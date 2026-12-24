<script setup lang="ts">
import Pic from "./Pic.vue";
import "./kpi-tiles.css";

/** parts that add up to 1 */
const { parts } = defineProps<{ parts: number[] }>();

const tones = ["var(--_hot)", "#c98a5e", "#6f6252"];
</script>

<template>
  <Pic
    ><rect
      v-for="(p, i) in parts"
      :key="i"
      :x="parts.slice(0, i).reduce((s, n) => s + n, 0) * 180"
      y="34"
      :width="Math.max(0, p * 180 - 2)"
      height="26"
      rx="4"
      :fill="tones[i % 3]"
  /></Pic>
</template>
