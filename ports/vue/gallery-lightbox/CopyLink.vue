<script setup lang="ts">
import { ref } from "vue";
import { type Text } from "./gallery-lightbox";
import "./gallery-lightbox.css";

const { url, text } = defineProps<{ url: string; text: Text }>();

const said = ref("");

const onClick = async () => {
  try {
    await navigator.clipboard.writeText(url);
    said.value = text.copied;
  } catch {
    said.value = text.failed;
  }
};
</script>

<template>
  <button type="button" class="uv-gal-copy" @click="onClick">
    <span aria-live="polite">{{ said || text.copy }}</span>
  </button>
</template>
