<script setup lang="ts">
import { type PagerProps } from "./pager-set";
import "./pager-set.css";

const { page, pages, onChange } = defineProps<PagerProps>();
</script>

<template>
  <div class="uv-pager uv-pager-scrub" :style="{ '--gaps': Math.max(1, pages - 1) }">
    <input
      type="range"
      :min="1"
      :max="pages"
      :value="page"
      aria-label="Page"
      @input="(e) => onChange(Number((e.target as HTMLInputElement).value))"
    />
  </div>
</template>
