<script setup lang="ts">
import "./status-pill.css";

/** A round button for the open pill. The child is its icon. */
const { label, color, onClick } = defineProps<{ label: string; color?: string; onClick: () => void }>();
</script>

<template>
  <button type="button" class="uv-pill-btn" :aria-label="label" :title="label" @click="onClick" :style="{ '--_c': color }"><slot /></button>
</template>
