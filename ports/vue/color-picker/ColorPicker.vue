<script setup lang="ts">
/**
 * Colour picker. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   const color = ref("#e4572e");
 *   <ColorPicker :value="color" @change="(v) => (color = v)" :swatches="['#e4572e', '#29335c']" />
 *
 * The value is always hex: #rrggbb, or #rrggbbaa once it is see-through. The text box shows HEX,
 * RGB, HSL or OKLCH and accepts any CSS colour, names included. contrast(a, b) is exported too.
 */
import { ref, shallowRef, useTemplateRef } from "vue";
import { clamp, dropper, type Format, formatColor, formats, fromHex, type Hsva, parse, toHex } from "./color-picker";
import { useEffect } from "./effect";
import "./color-picker.css";

const { value, onChange, swatches = [] } = defineProps<{ value: string; onChange: (hex: string) => void; swatches?: string[] }>();

const c = shallowRef(fromHex(value));
const format = ref<Format>("HEX");
const draft = ref<string | null>(null);
const invalid = ref(false);
const field = useTemplateRef<HTMLDivElement>("field");
const hasDropper = ref(false);
useEffect(() => {
  hasDropper.value = Boolean(dropper());
});

/* hex can't hold the hue of a grey, so the picker keeps its own and follows `value` only when it differs */
useEffect(() => {
  if (value.toLowerCase() !== toHex(c.value) && toHex(fromHex(value)) !== toHex(c.value)) c.value = fromHex(value, c.value.h);
}, [() => value]);

function set(to: Partial<Hsva>) {
  const next = { ...c.value, ...to };
  c.value = next;
  onChange(toHex(next));
}
function drag(e: PointerEvent) {
  if (!e.buttons) return;
  const b = field.value!.getBoundingClientRect();
  set({ s: clamp((e.clientX - b.left) / b.width), v: 1 - clamp((e.clientY - b.top) / b.height) });
}
function type(text: string) {
  draft.value = text;
  const next = parse(text, c.value.h);
  invalid.value = !next;
  if (next) set(next);
}

const onKeydown = (e: KeyboardEvent) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!d) return;
  e.preventDefault();
  const n = e.shiftKey ? 0.1 : 0.01;
  set({ s: clamp(c.value.s + d[0] * n), v: clamp(c.value.v + d[1] * n) });
};
</script>

<template>
  <div class="uv-color" :style="{ '--h': c.h, '--solid': toHex({ ...c, a: 1 }) }">
    <div
      ref="field"
      class="uv-color-field"
      @pointerdown="
        (e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          drag(e);
        }
      "
      @pointermove="drag"
    >
      <button
        type="button"
        class="uv-color-knob"
        :style="{ left: `${c.s * 100}%`, top: `${(1 - c.v) * 100}%` }"
        aria-label="Shade. Arrow keys change saturation and brightness"
        @keydown="onKeydown"
      ></button>
    </div>
    <div class="uv-color-bars">
      <div>
        <input
          type="range"
          :max="360"
          aria-label="Hue"
          :value="Math.round(c.h)"
          @input="(e) => set({ h: Number((e.target as HTMLInputElement).value) })"
        /><input
          type="range"
          :max="100"
          aria-label="Opacity"
          data-alpha=""
          :value="Math.round(c.a * 100)"
          @input="(e) => set({ a: Number((e.target as HTMLInputElement).value) / 100 })"
        />
      </div>
      <button
        v-if="hasDropper"
        type="button"
        class="uv-color-eye"
        aria-label="Pick from the screen"
        @click="
          async () => {
            try {
              set(fromHex((await new (dropper()!)().open()).sRGBHex, c.h));
            } catch {
              /* closed with Escape */
            }
          }
        "
      >
        <svg viewBox="0 0 24 24"><path d="m13 7 4 4M4 20l1-4 9-9 3 3-9 9-4 1Zm11-14 1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L18.5 9.5" /></svg>
      </button>
    </div>
    <div class="uv-color-text" :data-bad="invalid || undefined">
      <select aria-label="Format" :value="format" @change="(e) => (format = (e.target as HTMLSelectElement).value as Format)">
        <option v-for="f in formats" :key="f">{{ f }}</option></select
      ><input
        aria-label="Colour value"
        :aria-invalid="invalid"
        :spellcheck="false"
        autocomplete="off"
        :value="draft ?? formatColor(c, format)"
        @input="(e) => type((e.target as HTMLInputElement).value)"
        @focusout="
          () => {
            draft = null;
            invalid = false;
          }
        "
      />
    </div>
    <div v-if="swatches.length" class="uv-color-saved" role="group" aria-label="Swatches">
      <button v-for="s in swatches" :key="s" type="button" :aria-label="`Use ${s}`" :style="{ background: s }" @click="set(fromHex(s, c.h))"></button>
    </div>
  </div>
</template>
