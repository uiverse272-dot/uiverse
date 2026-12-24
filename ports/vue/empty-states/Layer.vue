<script setup lang="ts">
import "./empty-states.css";

const { by } = defineProps<{ by: number }>();
</script>

<template>
  <g class="uv-empty-l" :style="{ '--_by': by }"><slot /></g>
</template>
