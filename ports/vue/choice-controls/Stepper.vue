<script setup lang="ts">
import "./choice-controls.css";

const {
  value,
  onChange,
  min = 0,
  max = Infinity,
  label,
} = defineProps<{ value: number; onChange: (value: number) => void; min?: number; max?: number; label: string }>();
</script>

<template>
  <div class="uv-choice uv-step" role="group" :aria-label="label">
    <button type="button" aria-label="One fewer" :disabled="value <= min" @click="onChange(value - 1)">−</button><output>{{ value }}</output
    ><button type="button" aria-label="One more" :disabled="value >= max" @click="onChange(value + 1)">+</button>
  </div>
</template>
