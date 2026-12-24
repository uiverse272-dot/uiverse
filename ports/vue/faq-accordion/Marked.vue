<script setup lang="ts">
import { pieces } from "./faq-accordion";
import "./faq-accordion.css";

const { text, words } = defineProps<{ text: string; words: string[] }>();
</script>

<template>
  <template v-for="([hit, part], i) in pieces(text, words)" :key="i"
    ><mark v-if="hit">{{ part }}</mark
    ><template v-else>{{ part }}</template></template
  >
</template>
