<script setup lang="ts">
import { computed } from "vue";
import "./tag-combobox.css";

const { text, find } = defineProps<{ text: string; find: string }>();

const i = computed(() => (find ? text.toLowerCase().indexOf(find.toLowerCase()) : -1));
</script>

<template>
  <template v-if="i < 0">{{ text }}</template><template v-else
    >{{ text.slice(0, i) }}<mark>{{ text.slice(i, i + find.length) }}</mark
    >{{ text.slice(i + find.length) }}</template
  >
</template>
