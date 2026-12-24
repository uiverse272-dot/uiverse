<script setup lang="ts">
import "./empty-states.css";

const { x = 0, y = 0, turn = 0, seconds, from } = defineProps<{ x?: number; y?: number; turn?: number; seconds: number; from?: string }>();
</script>

<template>
  <g class="uv-empty-m" :style="{ '--_x': `${x}px`, '--_y': `${y}px`, '--_r': `${turn}deg`, '--_s': `${seconds}s`, '--_from': from }"><slot /></g>
</template>
