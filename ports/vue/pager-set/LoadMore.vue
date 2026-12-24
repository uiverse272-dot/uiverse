<script setup lang="ts">
import "./pager-set.css";

const { shown, total, onMore, label = "Load more" } = defineProps<{ shown: number; total: number; onMore: () => void; label?: string }>();
</script>

<template>
  <div class="uv-pager uv-pager-more">
    <button type="button" :disabled="shown >= total" @click="onMore">{{ label }}</button>
    <div><i :style="{ transform: `scaleX(${Math.min(1, shown / total)})` }"></i></div>
    <output>{{ shown }} of {{ total }}</output>
  </div>
</template>
