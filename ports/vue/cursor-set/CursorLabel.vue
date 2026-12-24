<script setup lang="ts">
import { useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { useEffect } from "./effect";
import "./cursor-set.css";

/** Carries a label that names the `data-cursor` element under the pointer. */
defineOptions({ inheritAttrs: false });
const { idle = false } = defineProps<{
  /** Move by itself while nobody is pointing at it. */
  idle?: boolean;
}>();

const box = useTemplateRef<HTMLDivElement>("box");
const tag = useTemplateRef<HTMLElement>("tag");
useEffect(() => {
  const el = box.value,
    label = tag.value;
  if (!el || !label) return;
  return track(el, idle, 0.24, ({ x, y, vx, on }) => {
    const r = el.getBoundingClientRect();
    const over = [...el.querySelectorAll<HTMLElement>("[data-cursor]")].find((c) => {
      const b = c.getBoundingClientRect(),
        px = x + r.left,
        py = y + r.top;
      return px >= b.left && px < b.right && py >= b.top && py < b.bottom;
    });
    const name = over?.dataset.cursor ?? "";
    if (name && label.textContent !== name) label.textContent = name;
    label.style.opacity = on && name ? "1" : "0";
    label.style.transform = `translate(${x - label.offsetWidth / 2}px, ${y}px) rotate(${Math.max(-14, Math.min(14, vx * 1.4))}deg)`;
  });
}, [() => idle]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-label" v-bind="$attrs"><slot /><b ref="tag" class="uv-cur-dot" aria-hidden="true"></b></div>
</template>
