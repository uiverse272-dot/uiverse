<script setup lang="ts">
import { computed } from "vue";
import Pic from "./Pic.vue";
import "./kpi-tiles.css";

const { value, target, max } = defineProps<{ value: number; target: number; max: number }>();

const x = computed(() => (target / max) * 180);
</script>

<template>
  <Pic
    ><rect y="40" width="180" height="14" rx="7" fill="var(--_off)" /><rect
      y="40"
      :width="Math.min(1, value / max) * 180"
      height="14"
      rx="7"
      :fill="value > target ? '#ff9270' : '#9fd356'"
    /><path :d="`M${x} 30v34`" stroke="currentColor" stroke-width="2" /><text :x="x" y="24" text-anchor="middle" fill="var(--_soft)" font-size="12"
      >Target {{ target }}</text
    ></Pic
  >
</template>
