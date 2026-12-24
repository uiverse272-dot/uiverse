<script setup lang="ts">
import { ref, useId, useTemplateRef } from "vue";
import { pin, type Side } from "./smart-tooltip";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./smart-tooltip.css";

const { trigger, label, side = "bottom" } = defineProps<{ trigger?: Rich; label: string; side?: Side }>();

const id = useId();
const open = ref(false);
const box = useTemplateRef<HTMLSpanElement>("box");
const pop = useTemplateRef<HTMLDivElement>("pop");

useEffect(() => {
  const button = box.value!.firstElementChild;
  button?.setAttribute("aria-expanded", String(open.value));
  button?.setAttribute("aria-controls", id);
}, [open]);

useEffect(() => {
  if (!open.value) return;
  const target = box.value!.firstElementChild as HTMLElement;
  const el = pop.value!;
  const unpin = pin(el, target, side);
  el.querySelector<HTMLElement>("input, button, a[href], select, textarea")?.focus({ preventScroll: true });
  const away = (e: PointerEvent) => {
    if (!el.contains(e.target as Node) && !target.contains(e.target as Node)) open.value = false;
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      open.value = false;
      target.focus();
    }
  };
  document.addEventListener("pointerdown", away);
  document.addEventListener("keydown", key);
  return () => {
    unpin();
    document.removeEventListener("pointerdown", away);
    document.removeEventListener("keydown", key);
  };
}, [open, () => side]);
</script>

<template>
  <span ref="box" style="display: contents" @click="open = !open"
    ><slot name="trigger"><RichText :of="trigger" /></slot
  ></span>
  <div ref="pop" :id="id" role="dialog" :aria-label="label" popover="manual" class="uv-tip uv-pop"><slot /></div>
</template>
