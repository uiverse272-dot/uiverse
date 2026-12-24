<script setup lang="ts">
import "./shop-filters.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg class="uv-shop-i" viewBox="0 0 24 24" aria-hidden="true"><path :d="d" /></svg>
</template>
