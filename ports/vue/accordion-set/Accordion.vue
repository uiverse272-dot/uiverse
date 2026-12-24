<script setup lang="ts">
/**
 * Accordion. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Accordion single :items="[{ title: 'Shipping', content: 'Two days.' }]" :default-open="0" />
 *
 * Built on the native details element, so the browser handles the keyboard, find-in-page and, with
 * `single`, closing the others. The height glides in CSS; where a browser can't, it just opens.
 */
import { useId } from "vue";
import { RichText, type Rich } from "./rich";
import "./accordion-set.css";

const {
  items,
  single = false,
  defaultOpen,
} = defineProps<{
  items: { title?: Rich; content?: Rich }[];
  /** opening one closes the others */
  single?: boolean;
  /** the index of the section that starts open */
  defaultOpen?: number;
}>();

const name = useId();
</script>

<template>
  <div class="uv-acc">
    <details v-for="(item, i) in items" :key="i" :name="single ? name : undefined" :open="i === defaultOpen">
      <summary><RichText :of="item.title" /><i aria-hidden="true"></i></summary>
      <div class="uv-acc-in"><RichText :of="item.content" /></div>
    </details>
  </div>
</template>
