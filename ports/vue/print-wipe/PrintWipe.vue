<script setup lang="ts">
/**
 * Screen print comparison. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PrintWipe label="Reveal the colour" :before="() => h('img', { src: '/drawing.png', alt: '' })" :after="() => h('img', { src: '/print.png', alt: '' })" />
 *
 * Drag across to wipe from one picture to another. It is a real range input underneath, so arrow keys, Home and End work
 * and a screen reader hears a slider. Both sides can be anything; make them the same shape.
 */
import { computed, shallowRef } from "vue";
import { RichText, type Rich } from "./rich";
import "./print-wipe.css";

defineOptions({ inheritAttrs: false });
const {
  label,
  before,
  after,
  value,
  defaultValue = 50,
  onChange,
} = defineProps<{
  /** Names the slider. */
  label: string;
  /** Underneath, seen past the handle. */
  before?: Rich;
  /** On top, seen up to the handle. */
  after?: Rich;
  /** How much of `after` shows, 0 to 100. Leave it out and it keeps track itself. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
}>();

const own = shallowRef(defaultValue);
const at = computed(() => Math.max(0, Math.min(100, value ?? own.value)));
</script>

<template>
  <div class="uv-wipe" :style="{ '--_at': `${at}%` }" v-bind="$attrs">
    <div>
      <slot name="before"><RichText :of="before" /></slot>
    </div>
    <div class="uv-wipe-top">
      <slot name="after"><RichText :of="after" /></slot>
    </div>
    <input
      type="range"
      :aria-label="label"
      :min="0"
      :max="100"
      :value="at"
      :aria-valuetext="`${Math.round(at)}%`"
      @input="
        (e) => {
          own = +(e.target as HTMLInputElement).value;
          onChange?.(+(e.target as HTMLInputElement).value);
        }
      "
    /><span class="uv-wipe-bar" aria-hidden="true"><i>↔</i></span>
  </div>
</template>
