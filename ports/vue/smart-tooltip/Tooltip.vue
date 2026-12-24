<script setup lang="ts">
/**
 * Tooltip and popover that find room. Uiverse Originals, MIT: free to use and adapt.
 * Vue 3.5, no dependencies.
 *
 *   <Tooltip text="Undo" keys="⌘Z"><button aria-label="Undo">…</button></Tooltip>
 *   <Popover label="View options" :trigger="() => h('button', 'View')">…</Popover>
 *
 * The bubble tries the side you ask for, then its opposite, then the others, slides along the edge
 * to stay in the window, and keeps its arrow on the target. Both use the browser's top layer, so
 * no overflow or z-index can cut them off.
 */
import { useId, useTemplateRef } from "vue";
import { hidden, pin, type Side } from "./smart-tooltip";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./smart-tooltip.css";

const { text, keys, side = "top", delay = 350 } = defineProps<{ text?: Rich; keys?: string; side?: Side; delay?: number }>();

const id = useId();
const box = useTemplateRef<HTMLSpanElement>("box");
const tip = useTemplateRef<HTMLSpanElement>("tip");
let timer: ReturnType<typeof setTimeout> | undefined;
let unpin: (() => void) | undefined;

function hide() {
  clearTimeout(timer);
  if (unpin) hidden.at = Date.now();
  unpin?.();
  unpin = undefined;
}
function show() {
  hide();
  timer = setTimeout(
    () => {
      unpin = pin(tip.value!, box.value!.firstElementChild!, side);
    },
    Date.now() - hidden.at < 300 ? 0 : delay,
  );
}
useEffect(() => {
  box.value!.firstElementChild?.setAttribute("aria-describedby", id);
  return () => {
    clearTimeout(timer);
    unpin?.();
  };
});
</script>

<template>
  <span
    ref="box"
    style="display: contents"
    @pointerenter="(e) => e.pointerType === 'mouse' && show()"
    @pointerleave="hide"
    @pointerdown="hide"
    @focusin="show"
    @focusout="hide"
    @keydown="(e) => e.key === 'Escape' && hide()"
    ><slot /></span
  ><span ref="tip" :id="id" role="tooltip" popover="manual" class="uv-tip"
    ><slot name="text"><RichText :of="text" /></slot><kbd v-if="keys">{{ keys }}</kbd></span
  >
</template>
