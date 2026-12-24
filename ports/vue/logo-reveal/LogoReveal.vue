<script setup lang="ts">
/**
 * Logo reveal. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <LogoReveal name="Sixfold" tag="Studio" :shapes="['M60 60 C…Z', '…']" />
 *
 * A mark draws itself stroke by stroke, fills, and the name rises in letter by letter. Pass your own `shapes` (SVG path
 * data) and their `viewBox`. Give it a new `key` to play it again. It is only CSS, so it plays before any script has loaded.
 */
import { computed, type CSSProperties } from "vue";
import { JOINED, type LogoShape, PETALS } from "./logo-reveal";
import "./logo-reveal.css";

defineOptions({ inheritAttrs: false });
const {
  name,
  tag,
  shapes = PETALS,
  viewBox = "0 0 120 120",
  color = "#d7ff3a",
} = defineProps<{
  name: string;
  tag?: string;
  /** Drawn in this order. */
  shapes?: LogoShape[];
  viewBox?: string;
  color?: string;
}>();

const letters = computed(() => (JOINED.test(name) ? [name] : [...name]));
const n = (i: number) => ({ "--_i": i }) as CSSProperties;
</script>

<template>
  <span class="uv-logo" :style="{ '--_c': color, '--_after': `${0.7 + shapes.length * 0.1}s` }" v-bind="$attrs"
    ><svg :viewBox="viewBox" aria-hidden="true">
      <g>
        <path
          v-for="(s, i) in shapes"
          :key="i"
          :d="(typeof s === 'string' ? { d: s } : s).d"
          :transform="(typeof s === 'string' ? { d: s } : s).transform"
          :pathLength="1"
          :fill-opacity="(typeof s === 'string' ? { d: s } : s).opacity"
          :style="n(i)"
        />
      </g></svg
    ><span class="uv-logo-text"
      ><span class="uv-logo-sr">{{ name }}</span
      ><span class="uv-logo-name" :dir="letters.length > 1 ? 'ltr' : undefined" aria-hidden="true"
        ><span v-for="(c, i) in letters" :key="i" :style="n(i)">{{ c }}</span></span
      ><span v-if="tag" class="uv-logo-tag">{{ tag }}</span></span
    ></span
  >
</template>
