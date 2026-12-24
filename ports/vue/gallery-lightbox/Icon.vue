<script setup lang="ts">
import "./gallery-lightbox.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="d" /></svg>
</template>
