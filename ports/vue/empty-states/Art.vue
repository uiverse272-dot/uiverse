<script setup lang="ts">
import "./empty-states.css";

/* the drawings: Layer leans, further when it is nearer to you; Drift never quite sits still */
const { on } = defineProps<{ on?: boolean }>();
</script>

<template>
  <svg class="uv-empty-art" viewBox="0 0 240 160" width="216" height="144" :data-on="on || undefined" aria-hidden="true"><slot /></svg>
</template>
