<script setup lang="ts">
import { computed } from "vue";
import "./status-pill.css";

/** A road with `children` driving along it. `progress` goes from 0 to 1. */
const { progress, label } = defineProps<{ progress: number; label: string }>();

const p = computed(() => Math.min(1, Math.max(0, progress)));
</script>

<template>
  <div
    class="uv-pill-road"
    role="progressbar"
    :aria-label="label"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(p * 100)"
    :style="{ '--_p': p }"
  >
    <span aria-hidden="true"><slot /></span>
  </div>
</template>
