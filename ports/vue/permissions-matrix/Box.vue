<script setup lang="ts">
import { computed } from "vue";
import { vHold } from "./hold";
import "./permissions-matrix.css";

/* one checkbox: a single cell, or the summary of many */
const { k, label, keys, on, locked, first, onReach, onFlip } = defineProps<{
  k: string;
  label: string;
  keys: string[];
  on: Set<string>;
  locked?: boolean;
  first: boolean;
  onReach: (k: string) => void;
  onFlip: (el: HTMLElement) => void;
}>();

const n = computed(() => keys.filter((c) => on.has(c)).length);
</script>

<template>
  <input
    type="checkbox"
    class="uv-pmat-box"
    v-hold="n === keys.length"
    :data-k="k"
    :aria-label="label"
    :aria-disabled="locked || undefined"
    :tabindex="first ? 0 : -1"
    :checked="n === keys.length"
    :ref="
      (el: any) => {
        if (el) el.indeterminate = n > 0 && n < keys.length;
      }
    "
    @focusin="onReach(k)"
    @change="(e) => onFlip(e.currentTarget as HTMLInputElement)"
  />
</template>
