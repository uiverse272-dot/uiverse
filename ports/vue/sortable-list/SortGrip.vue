<script setup lang="ts">
import "./sortable-list.css";

/** The grip of a row. Give it the `handle` that the list hands to each row. */
defineOptions({ inheritAttrs: false });
</script>

<template>
  <button type="button" class="uv-sort-grip" v-bind="$attrs">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" /></svg>
  </button>
</template>
