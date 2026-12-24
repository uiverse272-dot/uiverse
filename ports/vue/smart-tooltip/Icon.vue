<script setup lang="ts">
import "./smart-tooltip.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path :d="d" />
  </svg>
</template>
