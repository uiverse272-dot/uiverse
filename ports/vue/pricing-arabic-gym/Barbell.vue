<script setup lang="ts">
import { PLATES } from "./pricing-arabic-gym";
import "./pricing-arabic-gym.css";

const { plates } = defineProps<{ plates: number }>();
</script>

<template>
  <svg class="uv-pgym-bar" viewBox="0 0 210 86" aria-hidden="true">
    <path d="M4 40h202v6H4z" fill="#8d929d" />
    <template v-for="([color, r], i) in PLATES.slice(0, plates)" :key="i">
      <path v-for="x in [152 + i * 13, 47 - i * 13]" :key="x" :d="`M${x} ${43 - r}h11v${r * 2}h-11z`" :fill="color" />
    </template>
  </svg>
</template>
