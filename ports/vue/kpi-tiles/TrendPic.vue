<script setup lang="ts">
import { computed } from "vue";
import Pic from "./Pic.vue";
import "./kpi-tiles.css";

const { values } = defineProps<{ values: number[] }>();

const top = computed(() => Math.max(1, ...values));
const at = (v: number, i: number) => `${(i * 180) / (values.length - 1)} ${72 - (v / top.value) * 62}`;
const line = computed(() => values.map(at).join("L"));
</script>

<template>
  <Pic
    ><path :d="`M${line}L180 78L0 78Z`" fill="var(--_hot)" opacity=".14" /><path
      :d="`M${line}`"
      fill="none"
      stroke="var(--_hot)"
      stroke-width="2.5"
      stroke-linejoin="round" /><circle cx="180" :cy="72 - (values[values.length - 1] / top) * 62" r="4" fill="var(--_hot)"
  /></Pic>
</template>
