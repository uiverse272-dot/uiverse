<script setup lang="ts">
import "./reviews-summary.css";

const { value } = defineProps<{ value: number }>();
</script>

<template>
  <span class="uv-revs-stars" role="img" :aria-label="`${value} out of 5`" :style="{ '--_v': `${value * 20}%` }"></span>
</template>
