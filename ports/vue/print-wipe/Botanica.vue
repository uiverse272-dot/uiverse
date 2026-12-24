<script setup lang="ts">
import { computed } from "vue";
import "./print-wipe.css";

/** A sample print: three flowers, as line work or in two inks on coloured paper. */
const { inks } = defineProps<{ inks?: { paper: string; leaf: string; flower: string } }>();

const made = computed(() => inks ?? { paper: "#f5f0df", leaf: "none", flower: "none" });
const paper = computed(() => made.value.paper);
const leaf = computed(() => made.value.leaf);
const flower = computed(() => made.value.flower);
</script>

<template>
  <svg viewBox="0 0 560 366" aria-hidden="true">
    <rect width="560" height="366" :fill="paper" />
    <g :stroke="inks ? '#221d17' : '#544c37'">
      <g
        v-for="[x, y, s] in [
          [112, 130, 1],
          [291, 92, 0.75],
          [414, 190, 1.18],
        ]"
        :key="x"
        :transform="`translate(${x} ${y}) scale(${s})`"
      >
        <path d="M0 0Q-20 160 62 390" stroke-width="5" fill="none" />
        <path
          v-for="j in [0, 1, 2, 3, 4]"
          :key="j"
          :transform="`translate(${j * 6} ${90 + j * 43}) scale(${j % 2 ? -1 : 1} 1)`"
          d="M0 0Q65 -65 112 -53Q80 22 0 0"
          :fill="leaf"
        />
        <ellipse v-for="(_, i) in 14" :key="i" cy="-49" rx="16" ry="45" :transform="`rotate(${((i * 360) / 14).toFixed(2)})`" :fill="flower" />
        <circle r="27" :fill="leaf" />
      </g>
    </g>
  </svg>
</template>
