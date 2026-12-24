<script setup lang="ts">
import { pieces } from "./faq-search";
import "./faq-search.css";

const { text, q } = defineProps<{ text: string; q: string }>();
</script>

<template>
  <template v-for="([hit, part], i) in pieces(text, q)" :key="i"
    ><mark v-if="hit">{{ part }}</mark
    ><template v-else>{{ part }}</template></template
  >
</template>
