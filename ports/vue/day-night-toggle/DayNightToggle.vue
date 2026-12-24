<script setup lang="ts">
/**
 * Day and night toggle. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DayNightToggle :night="dark" @change="(v) => (dark = v)" />
 *
 * A real switch: the sun sets into a moon and the clouds clear for stars. `--uv-size` is its height.
 */
import { h } from "vue";
import { RichText } from "./rich";
import "./day-night-toggle.css";

const { night, onChange, label = "Dark mode" } = defineProps<{ night: boolean; onChange: (night: boolean) => void; label?: string }>();

/* every number is out of the 180 × 76 it was drawn at: left, top, size */
const spots = (list: number[][]) =>
  list.map(([x, y, size], i) =>
    h("i", {
      key: i,
      style: {
        left: `calc(${x} * var(--_u))`,
        top: `calc(${y} * var(--_u))`,
        width: `calc(${size} * var(--_u))`,
        height: `calc(${size} * var(--_u))`,
        animationDelay: `${i * 0.45}s`,
      },
    }),
  );
</script>

<template>
  <button type="button" class="uv-sky" role="switch" :aria-checked="night" :aria-label="label" @click="onChange(!night)">
    <span class="uv-sky-stars"
      ><RichText
        :of="
          () =>
            spots([
              [26, 16, 4],
              [52, 42, 4],
              [40, 58, 3],
              [78, 20, 3],
              [94, 50, 4],
            ])
        " /></span
    ><span class="uv-sky-clouds"
      ><RichText
        :of="
          () =>
            spots([
              [124, 34, 56],
              [94, 52, 44],
              [64, 64, 40],
            ])
        " /></span
    ><span class="uv-sky-knob"
      ><RichText
        :of="
          () =>
            spots([
              [14, 12, 16],
              [36, 30, 9],
              [20, 40, 7],
            ])
        "
    /></span>
  </button>
</template>
