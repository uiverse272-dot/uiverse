<script setup lang="ts">
import { useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { useEffect } from "./effect";
import "./cursor-set.css";

/** A glass that enlarges what is under it. */
defineOptions({ inheritAttrs: false });
const {
  idle = false,
  zoom = 2.1,
  size = 118,
} = defineProps<
  {
    /** Move by itself while nobody is pointing at it. */
    idle?: boolean;
  } & { zoom?: number; size?: number }
>();

const box = useTemplateRef<HTMLDivElement>("box");
const glass = useTemplateRef<HTMLDivElement>("glass");
const big = useTemplateRef<HTMLDivElement>("big");
useEffect(() => {
  const el = box.value,
    lens = glass.value,
    copy = big.value;
  if (!el || !lens || !copy) return;
  return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
    lens.style.opacity = on ? "1" : "0";
    lens.style.transform = `translate(${x}px, ${y}px)`;
    copy.style.width = `${w}px`;
    copy.style.height = `${h}px`;
    copy.style.transform = `translate(${size / 2 - x * zoom}px, ${size / 2 - y * zoom}px) scale(${zoom})`;
  });
}, [() => idle, () => zoom, () => size]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-lens" :style="{ '--_s': `${size}px` }" v-bind="$attrs">
    <div><slot /></div>
    <div ref="glass" class="uv-cur-dot" aria-hidden="true" inert>
      <div ref="big"><slot /></div>
    </div>
  </div>
</template>
