<script setup lang="ts">
import { computed } from "vue";
import { isBox, kindOf, type Row } from "./json-viewer";
import Lit from "./Lit.vue";
import "./json-viewer.css";

const { row, q } = defineProps<{ row: Row; q: string }>();

const made = computed(() => row);
const v = computed(() => made.value.value);
const kids = computed(() => made.value.kids);
</script>

<template>
  <span v-if="isBox(v)" class="uv-json-hint">{{
    kids ? `${kids} ${Array.isArray(v) ? "item" : "key"}${kids > 1 ? "s" : ""}` : Array.isArray(v) ? "empty list" : "empty"
  }}</span><span v-else-if="typeof v !== 'string'" :class="`uv-json-${kindOf(v)}`"><Lit :text="String(v)" :q="q" /></span
  ><span v-else class="uv-json-string"
    ><i v-if="/^#[0-9a-f]{6}$/i.test(v)" class="uv-json-chip" :style="{ background: v }"></i>"<Lit :text="v" :q="q" />"</span
  >
</template>
