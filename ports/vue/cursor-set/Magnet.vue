<script setup lang="ts">
/**
 * Six cursors for the web. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Magnet><button>Pull me</button></Magnet>
 *   <Torch :hidden="() => h('p', 'The key is under the mat')"><p>Nothing to see here</p></Torch>
 *   also <Magnifier>, <RibbonTrail>, <CursorLabel> and <StampTrail>
 *
 * Each one is an area; inside it the pointer does something. Take the ones you need, they only share `track`. With
 * `idle` a slow lead moves it while nobody is pointing. Content stays readable and clickable without a pointer.
 */
import { useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { useEffect } from "./effect";
import "./cursor-set.css";

defineOptions({ inheritAttrs: false });
const { idle = false, reach = 130 } = defineProps<
  {
    /** Move by itself while nobody is pointing at it. */
    idle?: boolean;
  } & { reach?: number }
>();

const box = useTemplateRef<HTMLDivElement>("box");
const held = useTemplateRef<HTMLDivElement>("held");
const ring = useTemplateRef<HTMLElement>("ring");
useEffect(() => {
  const el = box.value,
    inner = held.value,
    dot = ring.value;
  if (!el || !inner || !dot) return;
  let px = 0,
    py = 0;
  return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
    const dx = x - w / 2,
      dy = y - h / 2,
      near = on ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
    px += (dx * near * 0.5 - px) * 0.2;
    py += (dy * near * 0.5 - py) * 0.2;
    inner.style.transform = `translate(${px}px, ${py}px)`;
    dot.style.opacity = on ? "1" : "0";
    dot.style.transform = `translate(${x}px, ${y}px) scale(${1 + near * 0.9})`;
  });
}, [() => idle, () => reach]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-magnet" v-bind="$attrs">
    <div ref="held"><slot /></div>
    <i ref="ring" class="uv-cur-dot" aria-hidden="true"></i>
  </div>
</template>
