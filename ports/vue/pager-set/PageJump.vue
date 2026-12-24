<script setup lang="ts">
import { type PagerProps } from "./pager-set";
import Arrow from "./Arrow.vue";
import "./pager-set.css";

const { page, pages, onChange } = defineProps<PagerProps>();

const go = (input: HTMLInputElement) => {
  const n = Math.round(Number(input.value));
  if (n) onChange(Math.max(1, Math.min(pages, n)));
  else input.value = String(page);
};
</script>

<template>
  <div class="uv-pager uv-pager-jump">
    <Arrow :page="page" :pages="pages" @change="onChange" :by="-1" /><span
      >Page
      <input
        :key="page"
        :defaultValue.prop="String(page)"
        inputmode="numeric"
        aria-label="Go to page"
        @focusin="(e) => (e.target as HTMLInputElement).select()"
        @focusout="(e) => go(e.target as HTMLInputElement)"
        @keydown="(e) => e.key === 'Enter' && go(e.currentTarget as HTMLInputElement)"
      />
      of {{ pages }}</span
    ><Arrow :page="page" :pages="pages" @change="onChange" :by="1" />
  </div>
</template>
