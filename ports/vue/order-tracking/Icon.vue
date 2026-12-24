<script setup lang="ts">
import "./order-tracking.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg class="uv-trk-i" viewBox="0 0 24 24" aria-hidden="true"><path :d="d" /></svg>
</template>
