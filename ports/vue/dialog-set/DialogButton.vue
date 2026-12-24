<script setup lang="ts">
import "./dialog-set.css";

defineOptions({ inheritAttrs: false });
const { tone } = defineProps<{ tone?: "dark" | "danger" }>();
</script>

<template>
  <button type="button" class="uv-dialog-btn" :data-tone="tone" v-bind="$attrs"><slot /></button>
</template>
