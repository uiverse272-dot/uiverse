<script setup lang="ts">
import "./cookie-consent.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg class="uv-cook-icon" viewBox="0 0 24 24" aria-hidden="true"><path :d="d" /></svg>
</template>
