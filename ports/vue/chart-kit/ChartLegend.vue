<script setup lang="ts">
import { type Series } from "./chart-kit";
import "./chart-kit.css";

const { series, onToggle, label = "Show series" } = defineProps<{ series: Series[]; onToggle: (name: string) => void; label?: string }>();
</script>

<template>
  <div class="uv-chart uv-chart-keys" role="group" :aria-label="label">
    <button v-for="s in series" :key="s.name" type="button" :aria-pressed="!s.hidden" :style="{ '--c': s.color }" @click="onToggle(s.name)">
      <i></i>{{ s.name }}
    </button>
  </div>
</template>
