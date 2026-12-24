<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import Icon from "./Icon.vue";
import "./faq-accordion.css";

const { id } = defineProps<{ id: string }>();

const said = ref("");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
async function copy() {
  const url = new URL(location.href);
  url.hash = id;
  try {
    await navigator.clipboard.writeText(url.href);
    said.value = "Link copied";
  } catch {
    said.value = "Couldn't copy";
  }
  clearTimeout(timer);
  timer = setTimeout(() => (said.value = ""), 1800);
}
</script>

<template>
  <button type="button" @click="copy">
    <Icon d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" /><span
      aria-live="polite"
      >{{ said || "Copy link" }}</span
    >
  </button>
</template>
