<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { away } from "./select-dropdown";
import type { MenuItem } from "./types";
import { useEffect } from "./effect";
import Menu from "./Menu.vue";
import "./select-dropdown.css";

const { label, items } = defineProps<{ label: string; items: MenuItem[] /** what the button shows, when it is not just the label */ }>();

const root = useTemplateRef<HTMLDivElement>("root");
const button = useTemplateRef<HTMLButtonElement>("button");
const open = ref(false);
useEffect(() => (open.value ? away(root.value!, () => (open.value = false)) : undefined), [open]);
</script>

<template>
  <div class="uv-sel" ref="root">
    <button
      ref="button"
      type="button"
      class="uv-sel-btn"
      :aria-label="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="open = !open"
      @keydown="
        (e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            open = true;
          }
        }
      "
    >
      <slot>{{ label }}</slot></button
    ><Menu
      v-if="open"
      :label="label"
      :items="items"
      :close="
        () => {
          open = false;
          button?.focus();
        }
      "
    />
  </div>
</template>
