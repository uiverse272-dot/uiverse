<script setup lang="ts">
/**
 * Copy button. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CopyButton text="npm install" />
 *
 * The icon turns from copy to check, the label slides, and screen readers hear "Copied". Browsers
 * only allow copying on https and localhost; elsewhere the label says it didn't work.
 */
import { onBeforeUnmount, ref } from "vue";
import "./copy-button.css";

const {
  text,
  label = "Copy",
  done = "Copied",
  failed = "Press ⌘C",
  onCopy,
} = defineProps<{ text: string; label?: string; done?: string; failed?: string; onCopy?: () => void }>();

const state = ref<"idle" | "done" | "failed">("idle");
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function copy() {
  try {
    await navigator.clipboard.writeText(text);
    state.value = "done";
    onCopy?.();
  } catch {
    state.value = "failed";
  }
  clearTimeout(timer);
  timer = setTimeout(() => (state.value = "idle"), 1800);
}
</script>

<template>
  <button type="button" class="uv-copy" :data-state="state" :aria-label="label" @click="copy">
    <span aria-hidden="true"
      ><svg viewBox="0 0 16 16"><path d="M7 5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM11 2.5H4A1.5 1.5 0 0 0 2.5 4v7" /></svg
      ><svg viewBox="0 0 16 16"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg></span
    ><span aria-hidden="true"
      ><b :data-on="state === 'idle' || undefined">{{ label }}</b
      ><b :data-on="state === 'done' || undefined">{{ done }}</b
      ><b :data-on="state === 'failed' || undefined">{{ failed }}</b></span
    ></button
  ><span class="uv-copy-say" role="status"
    ><template v-if="state !== 'idle'">{{ state === "done" ? done : failed }}</template></span
  >
</template>
