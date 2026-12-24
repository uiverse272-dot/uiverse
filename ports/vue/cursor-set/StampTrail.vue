<script setup lang="ts">
import { h, shallowRef, useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./cursor-set.css";

/** Prints a shape every few steps and lets the oldest fade. */
defineOptions({ inheritAttrs: false });
const {
  idle = false,
  stamps,
  every = 48,
  keep = 9,
} = defineProps<
  {
    /** Move by itself while nobody is pointing at it. */
    idle?: boolean;
  } & { stamps?: Rich[]; every?: number; keep?: number }
>();

const pic = (children: Rich) => h("svg", { viewBox: "0 0 54 54" }, [h(RichText, { of: children })]);
const STAMPS = [
  () => pic(h("path", { d: "M27 5l6 15 16 1-12 10 4 16-14-9-14 9 4-16L5 21l16-1z", fill: "#e2472f" })),
  () =>
    pic([
      h("circle", { cx: "27", cy: "27", r: "19", fill: "#ffd24a" }),
      h("circle", { cx: "20", cy: "23", r: "3", fill: "#1b2f45" }),
      h("circle", { cx: "34", cy: "23", r: "3", fill: "#1b2f45" }),
      h("path", { d: "M18 32q9 9 18 0", fill: "none", stroke: "#1b2f45", "stroke-width": "3", "stroke-linecap": "round" }),
    ]),
  () => pic(h("path", { d: "M27 47C4 31 8 11 20 11c5 0 7 5 7 5s2-5 7-5c12 0 16 20-7 36z", fill: "#b23a78" })),
  () =>
    pic([
      h("path", { d: "M27 6c14 0 20 9 20 20H7C7 15 13 6 27 6zM22 26h10l-2 20h-6z", fill: "#2f6f5e" }),
      h("circle", { cx: "20", cy: "17", r: "3", fill: "#fff" }),
      h("circle", { cx: "33", cy: "15", r: "4", fill: "#fff" }),
    ]),
];
const box = useTemplateRef<HTMLDivElement>("box");
const prints = shallowRef<{ n: number; x: number; y: number }[]>([]);
useEffect(() => {
  const el = box.value;
  if (!el) return;
  let px = -999,
    py = -999,
    n = 0;
  return track(el, idle, 0.5, ({ x, y, on }) => {
    if (!on || Math.hypot(x - px, y - py) < every) return;
    px = x;
    py = y;
    const print = { n: n++, x, y };
    /* one more than we keep stays a moment, on its way out */
    prints.value = [...prints.value.slice(-keep), print];
  });
}, [() => idle, () => every, () => keep]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-stamp" v-bind="$attrs">
    <slot /><span
      v-for="(p, i) in prints"
      :key="p.n"
      aria-hidden="true"
      :data-bye="i < prints.length - keep || undefined"
      :style="{ left: `${p.x}px`, top: `${p.y}px`, '--_a': `${((p.n * 47) % 60) - 30}deg` }"
      ><RichText :of="(stamps ?? STAMPS)[p.n % (stamps ?? STAMPS).length]"
    /></span>
  </div>
</template>
