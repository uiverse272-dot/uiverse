<script setup lang="ts">
import { computed } from "vue";
import { type PagerProps } from "./pager-set";
import "./pager-set.css";

const { page, pages, onChange, by } = defineProps<PagerProps & { by: 1 | -1 }>();

const to = computed(() => page + by);
</script>

<template>
  <button type="button" :aria-label="by < 0 ? 'Previous page' : 'Next page'" :disabled="to < 1 || to > pages" @click="onChange(to)">
    <svg viewBox="0 0 24 24"><path :d="by < 0 ? 'm14 6-6 6 6 6' : 'm10 6 6 6-6 6'" /></svg>
  </button>
</template>
