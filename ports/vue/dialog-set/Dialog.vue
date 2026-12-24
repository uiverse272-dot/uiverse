<script setup lang="ts">
/**
 * Dialog set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Dialog :open="open" @close="close" title="Leave without publishing?">…</Dialog>
 *   <ConfirmDialog :open="open" @close="close" @confirm="remove" title="Delete this project?" phrase="north-pier" />
 *
 * Built on the native dialog element, so the browser holds the focus, closes on Escape and gives
 * the focus back. With `sticky`, a click outside nudges the dialog instead of closing it.
 */
import { useId, useTemplateRef } from "vue";
import { RichText } from "./rich";
import type { DialogProps } from "./types";
import { useEffect } from "./effect";
import "./dialog-set.css";

const { open, onClose, title, sticky } = defineProps<DialogProps>();

const id = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");
let back = null as Element | null;
useEffect(() => {
  if (!open) return;
  const el = dialog.value!;
  if (!el.open) {
    back = document.activeElement;
    el.showModal();
  }
  /* the browser gives the focus back on Escape; this covers your own setOpen(false) */
  const to = back as HTMLElement | null;
  return () => to?.focus();
}, [() => open]);

function outside(e: MouseEvent) {
  const r = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
  return (
    e.target === (e.currentTarget as HTMLDialogElement) && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  );
}
function onClick(e: MouseEvent) {
  const el = e.currentTarget as HTMLDialogElement;
  if (!outside(e)) return;
  if (!sticky) return el.close();
  delete el.dataset.shake;
  void el.offsetWidth; /* restarts the animation */
  el.dataset.shake = "";
}
</script>

<template>
  <dialog
    v-if="open"
    ref="dialog"
    class="uv-dialog"
    :data-sticky="sticky || undefined"
    :aria-labelledby="id"
    @close="onClose"
    @click="onClick"
    @mousedown="
      (e) => {
        if (outside(e)) e.preventDefault(); /* keeps the focus where it was */
      }
    "
  >
    <h2 :id="id">
      <slot name="title"><RichText :of="title" /></slot>
    </h2>
    <slot />
  </dialog>
</template>
