<script setup lang="ts">
import "./anchor-nav.css";

const { fill } = defineProps<{ fill: string }>();
</script>

<template>
  <svg viewBox="0 0 46 46" aria-hidden="true">
    <rect width="46" height="46" rx="10" :fill="fill" />
    <slot />
  </svg>
</template>
