<script setup lang="ts">
import "./testimonials-postcards.css";

const { sky } = defineProps<{ sky: string }>();
</script>

<template>
  <svg viewBox="0 0 84 100">
    <rect width="84" height="100" :fill="sky" />
    <slot />
  </svg>
</template>
