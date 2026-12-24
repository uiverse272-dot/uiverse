<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { type Text, TICK } from "./order-tracking";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import "./order-tracking.css";

const { number, text } = defineProps<{ number: string; text: Text }>();

const said = ref("");
const code = useTemplateRef<HTMLElement>("code");
useEffect(() => {
  if (!said.value) return;
  const timer = setTimeout(() => (said.value = ""), 1800);
  return () => clearTimeout(timer);
}, [said]);
async function copy() {
  try {
    await navigator.clipboard.writeText(number.replace(/\s/g, ""));
    said.value = text.copied;
  } catch {
    /* no permission, or a page without https: select it, so it can be copied by hand */
    getSelection()?.selectAllChildren(code.value!);
    said.value = text.selected;
  }
}
</script>

<template>
  <div class="uv-trk-num">
    <b ref="code" dir="ltr">{{ number }}</b
    ><button type="button" @click="copy">
      <Icon
        :d="
          said
            ? TICK
            : 'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2'
        "
      /><span aria-live="polite">{{ said || text.copy }}</span>
    </button>
  </div>
</template>
