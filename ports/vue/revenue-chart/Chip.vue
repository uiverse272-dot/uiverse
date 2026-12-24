<script setup lang="ts">
import { computed } from "vue";
import "./revenue-chart.css";

const { value, lowerIsBetter } = defineProps<{ value: number | null; lowerIsBetter?: boolean }>();

const flat = computed(() => Math.abs(value ?? 0) < 0.05);
</script>

<template>
  <em v-if="value !== null" class="uv-rchart-chip" :data-good="flat ? undefined : value > 0 !== !!lowerIsBetter"
    ><template v-if="!flat">{{ value > 0 ? "↑ " : "↓ " }}</template
    >{{ Math.abs(value).toFixed(1) }}%</em
  >
</template>
