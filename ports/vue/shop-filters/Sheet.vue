<script setup lang="ts">
import { useTemplateRef } from "vue";
import { say, type Text } from "./shop-filters";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import "./shop-filters.css";

const { text, count, onClear, onClose } = defineProps<{ text: Text; count: number; onClear?: () => void; onClose: () => void }>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
useEffect(() => {
  if (!dialog.value!.open) dialog.value!.showModal();
});
const close = () => dialog.value!.close();
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-shop-sheet"
    :aria-label="text.filters"
    @close="onClose"
    @click="
      (e) => {
        if (e.target === (e.currentTarget as HTMLDialogElement)) close();
      }
    "
  >
    <header>
      <h2>{{ text.filters }}</h2>
      <button type="button" :aria-label="text.close" @click="close"><Icon d="M6 6l12 12M18 6 6 18" /></button>
    </header>
    <slot />
    <footer>
      <button v-if="onClear" type="button" class="uv-shop-clear" @click="onClear">{{ text.clear }}</button
      ><button type="button" class="uv-shop-go" @click="close">
        <span aria-live="polite">{{ say(text.show, { n: count }) }}</span>
      </button>
    </footer>
  </dialog>
</template>
