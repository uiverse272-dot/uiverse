<script setup lang="ts">
/**
 * Grain gradient. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <GrainGradient :colors="['#ff8a5b', '#c084fc', '#fbbf24', '#f472b6']"><h1>Warm light</h1></GrainGradient>
 *
 * Soft colour blobs drift under a film-grain layer. It is only CSS and one inline SVG, so there is nothing to run.
 * On a dark `background`, use `blend="screen"`. `speed={0}` holds it still.
 */
import { WARM } from "./grain-gradient";
import "./grain-gradient.css";

defineOptions({ inheritAttrs: false });
const {
  colors = WARM,
  background = "#f1e6d8",
  grain = 0.32,
  blend = "multiply",
  speed = 1,
} = defineProps<{
  /** Up to four blobs. Any CSS colour, `var()` included. */
  colors?: string[];
  background?: string;
  /** Strength of the grain, 0 to 1. */
  grain?: number;
  /** `multiply` for light backgrounds, `screen` for dark ones. */
  blend?: "multiply" | "screen" | "normal";
  speed?: number;
}>();
</script>

<template>
  <div
    class="uv-grain"
    :style="{ background: background, '--_grain': grain, '--_blend': blend, '--_rate': speed || 1, '--_run': speed ? 'running' : 'paused' }"
    v-bind="$attrs"
  >
    <div class="uv-grain-sky" aria-hidden="true"><i v-for="(color, i) in colors.slice(0, 4)" :key="i" :style="{ background: color }"></i><b></b></div>
    <div class="uv-grain-in"><slot /></div>
  </div>
</template>
