<script setup lang="ts">
import "./command-palette.css";

const { d } = defineProps<{ d: string }>();
</script>

<template>
  <svg viewBox="0 0 24 24"><path :d="d" /></svg>
</template>
