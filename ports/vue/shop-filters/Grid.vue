<script setup lang="ts" generic="T extends { id: string | number }">
import { computed, useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./shop-filters.css";

/** Lays out the results, and slides each one from where it was to where it is now. */
const { list, render } = defineProps<{ list: T[]; render: (item: T) => Rich }>();

const cells = new Map<T["id"], HTMLElement>();
let places = new Map<T["id"], { x: number; y: number }>();
const grid = useTemplateRef<HTMLDivElement>("grid");
const order = computed(() => list.map((i) => i.id).join());
useEffect(() => {
  const was = places,
    still = !was.size || matchMedia("(prefers-reduced-motion: reduce)").matches;
  places = new Map([...cells].map(([id, el]) => [id, { x: el.offsetLeft, y: el.offsetTop }]));
  if (still) return;
  for (const [id, el] of cells) {
    const a = was.get(id),
      b = places.get(id)!,
      now = new DOMMatrix(getComputedStyle(el).transform); /* it may still be on its way */
    el.getAnimations().forEach((x) => x.cancel());
    const x = a ? a.x - b.x + now.e : 0,
      y = a ? a.y - b.y + now.f : 8;
    if (x || y)
      el.animate(
        { transform: [`translate(${x}px, ${y}px)`, "none"], opacity: [a ? 1 : 0, 1] },
        { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" },
      );
  }
}, [order]);
useEffect(() => {
  const seen = new ResizeObserver(() => {
    for (const [id, el] of cells) places.set(id, { x: el.offsetLeft, y: el.offsetTop });
  });
  seen.observe(grid.value!);
  return () => seen.disconnect();
});
</script>

<template>
  <div class="uv-shop-grid" ref="grid" role="list">
    <div
      v-for="item in list"
      :key="item.id"
      role="listitem"
      :ref="
        (el: any) => {
          if (el) {
            cells.set(item.id, el!);
          } else {
            cells.delete(item.id);
          }
        }
      "
    >
      <RichText :of="render(item)" />
    </div>
  </div>
</template>
