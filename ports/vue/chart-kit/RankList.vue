<script setup lang="ts">
import { computed } from "vue";
import "./chart-kit.css";

const { items, max } = defineProps<{ items: { name: string; value: number }[]; /** the value of a full bar */ max?: number }>();

const top = computed(() => max ?? Math.max(1, ...items.map((i) => i.value)));
</script>

<template>
  <ul class="uv-chart uv-chart-rank">
    <li v-for="i in items" :key="i.name">
      <span>{{ i.name }}</span
      ><i :style="{ width: `${(i.value / top) * 100}%` }"></i><span>{{ i.value }}</span>
    </li>
  </ul>
</template>
