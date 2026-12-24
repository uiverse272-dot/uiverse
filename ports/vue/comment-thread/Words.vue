<script setup lang="ts">
import { pieces } from "./comment-thread";
import "./comment-thread.css";

const { text, people } = defineProps<{ text: string; people: string[] }>();
</script>

<template>
  <template v-for="([tag, part], i) in pieces(text, people)" :key="i"
    ><code v-if="tag === 'code'">{{ part }}</code
    ><b v-else-if="tag === 'b'">{{ part }}</b
    ><span v-else-if="tag === 'span'">{{ part }}</span
    ><template v-else>{{ part }}</template></template
  >
</template>
