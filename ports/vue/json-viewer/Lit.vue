<script setup lang="ts">
import { computed } from "vue";
import "./json-viewer.css";

const { text, q } = defineProps<{ text: string; q: string }>();

const i = computed(() => (q ? text.toLowerCase().indexOf(q) : -1));
</script>

<template>
  <template v-if="i < 0">{{ text }}</template><template v-else
    >{{ text.slice(0, i) }}<mark>{{ text.slice(i, i + q.length) }}</mark
    >{{ text.slice(i + q.length) }}</template
  >
</template>
