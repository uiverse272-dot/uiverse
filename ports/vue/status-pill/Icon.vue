<script setup lang="ts">
import "./status-pill.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg viewBox="0 0 20 20" aria-hidden="true"><path :d="d" /></svg>
</template>
