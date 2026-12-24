<script setup lang="ts">
/**
 * Signature pad. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SignaturePad @change="(v) => (svg = v)" />      svg is the signature as an SVG string, or null when empty
 *
 * Sign with a finger, a pen or a mouse. The ink swells and thins with speed and pressure. Anyone
 * who can't draw can type instead. The SVG is cropped to the signature. It is a picture of a name,
 * not proof of who signed: check with a lawyer what your documents need.
 */
import { computed, ref, shallowRef } from "vue";
import { defaultInks, H, outline, type Point, toSvg, W } from "./signature-pad";
import "./signature-pad.css";

const {
  onChange,
  inks = defaultInks,
  label = "Signature",
} = defineProps<{ onChange: (svg: string | null) => void; inks?: { name: string; color: string }[]; label?: string }>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const strokes = shallowRef<Point[][]>([]);
const live = shallowRef<Point[]>([]);
const ink = ref(inks[0].color);
const typed = ref<string | null>(null);
let pen = { x: 0, y: 0, w: 0, t: 0, points: [] as Point[] };

/* every change goes through here, so the parent always has the current picture */
function set(to: { strokes?: Point[][]; typed?: string | null; ink?: string }) {
  const next = { strokes: strokes.value, typed: typed.value, ink: ink.value, ...to };
  strokes.value = next.strokes;
  typed.value = next.typed;
  ink.value = next.ink;
  onChange(next.typed === null ? toSvg(next.strokes, "", next.ink) : next.typed.trim() ? toSvg([], next.typed.trim(), next.ink) : null);
}
const at = (e: { clientX: number; clientY: number }, el: Element) => {
  const b = el.getBoundingClientRect();
  return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H];
};
function down(e: PointerEvent) {
  if (!e.isPrimary || e.button) return;
  (e.currentTarget as Element).setPointerCapture(e.pointerId);
  const [x, y] = at(e, e.currentTarget as Element);
  pen = { x, y, w: 1.8, t: e.timeStamp, points: [[x, y, 1.8]] };
  live.value = pen.points;
}
function move(e: PointerEvent) {
  const p = pen;
  if (!p.points.length) return;
  const steps = e.getCoalescedEvents?.() ?? [];
  for (const m of steps.length ? steps : [e]) {
    const [x, y] = at(m, e.currentTarget as Element),
      d = Math.hypot(x - p.x, y - p.y);
    if (d < 1.6) continue;
    const speed = d / Math.max(1, m.timeStamp - p.t);
    const want = m.pointerType === "pen" ? 0.6 + m.pressure * 3.4 : Math.max(0.7, 3 - speed * 1.5);
    p.w += (want - p.w) * 0.25;
    p.x += (x - p.x) * 0.7;
    p.y += (y - p.y) * 0.7;
    p.t = m.timeStamp;
    p.points.push([p.x, p.y, p.w]);
  }
  live.value = [...p.points];
}
function up() {
  const { points } = pen;
  if (!points.length) return;
  pen.points = [];
  live.value = [];
  set({ strokes: [...strokes.value, points] });
}
const empty = computed(() => (typed.value === null ? !strokes.value.length : !typed.value));
</script>

<template>
  <div class="uv-sign">
    <div class="uv-sign-pad">
      <svg
        v-if="typed === null"
        :viewBox="`0 0 ${W} ${H}`"
        role="img"
        :aria-label="`${label}. Use Type instead if you can't draw.`"
        :fill="ink"
        @pointerdown="down"
        @pointermove="move"
        @lostpointer.capture="up"
      >
        <path v-for="(s, i) in [...strokes, ...(live.length ? [live] : [])]" :key="i" :d="outline(s)" /></svg
      ><input
        v-else
        aria-label="Type your name"
        autocomplete="name"
        :maxlength="28"
        v-autofocus
        :value="typed"
        :style="{ color: ink }"
        @input="(e) => set({ typed: (e.target as HTMLInputElement).value })"
      />
    </div>
    <div class="uv-sign-tools">
      <button type="button" :disabled="typed !== null || empty" @click="set({ strokes: strokes.slice(0, -1) })">Undo</button
      ><button type="button" :disabled="empty" @click="set(typed === null ? { strokes: [] } : { typed: '' })">Clear</button
      ><button type="button" @click="set({ typed: typed === null ? '' : null })">{{ typed === null ? "Type instead" : "Draw instead" }}</button>
      <div role="group" aria-label="Ink">
        <button
          v-for="i in inks"
          :key="i.color"
          type="button"
          :aria-label="`${i.name} ink`"
          :aria-pressed="i.color === ink"
          :style="{ background: i.color, color: i.color }"
          @click="set({ ink: i.color })"
        ></button>
      </div>
    </div>
  </div>
</template>
