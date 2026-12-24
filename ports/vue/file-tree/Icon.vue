<script setup lang="ts">
import { computed } from "vue";
import { hues, type TreeFile } from "./file-tree";
import "./file-tree.css";

const { file } = defineProps<{ file: TreeFile }>();

const c = computed(() => hues[file.name.split(".").pop()!] ?? "#94a3b8");
</script>

<template>
  <svg v-if="file.files" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M1.5 4.5c0-.8.7-1.5 1.5-1.5h3.2l1.5 1.5H13c.8 0 1.5.7 1.5 1.5v6c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5z" fill="#f2c94c" />
    <path d="M1.5 6.5h13v5.5c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5z" fill="#f7d96c" /></svg
  ><svg v-else viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3.5 1.5h6l3 3v10h-9z" :fill="`${c}22`" :stroke="c" />
    <path d="M9.5 1.5v3h3" fill="none" :stroke="c" />
  </svg>
</template>
