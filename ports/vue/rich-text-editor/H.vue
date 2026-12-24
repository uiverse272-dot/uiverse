<script setup lang="ts">
import "./rich-text-editor.css";

const { n } = defineProps<{ n: string }>();
</script>

<template>
  <span
    >H<sub>{{ n }}</sub></span
  >
</template>
