<script setup lang="ts" generic="T">
/**
 * Drag to reorder list. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SortableList label="Set list" :items="songs" @change="(next) => (songs = next)" :get-id="(s) => s.id" :get-name="(s) => s.title">
 *     <template #default="{ item, handle }"><div class="row">{{ item.title }}<SortGrip v-bind="handle" /></div></template>
 *   </SortableList>
 *
 * Put the grip wherever you like in the row. It works with a mouse, a finger or the keyboard (Space
 * lifts, arrows move, Space drops, Escape puts it back), and tells screen readers where the row is.
 */
import { computed, ref, shallowRef, useTemplateRef } from "vue";
import { type Held } from "./sortable-list";
import { useEffect, afterRender } from "./effect";
import "./sortable-list.css";

const {
  items,
  onChange,
  getId,
  getName,
  label,
  gap = 6,
} = defineProps<{
  items: T[];
  onChange: (items: T[]) => void;
  getId: (item: T) => string | number;
  /** what a screen reader calls the row */
  getName: (item: T) => string;
  label: string;
  gap?: number;
}>();

const held = shallowRef<Held | null>(null);
const said = ref("");
const list = useTemplateRef<HTMLOListElement>("list");
let grab = { from: 0, start: 0, y: 0, rows: [] as { top: number; height: number }[] };
let settle: { index: number; top: number; focus: Element | null } | null = null;

function lift(from: number, by: Held["by"], y = 0) {
  const rows = [...list.value!.children].map((el) => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight }));
  grab = { from, start: y - list.value!.getBoundingClientRect().top, y, rows };
  held.value = { from, to: from, shift: 0, room: rows[from].height, by };
  said.value = `Lifted ${getName(items[from])}. Arrows move it, Space drops it.`;
}
/* measured against the list, so it stays right while the page scrolls under it */
function follow() {
  const { from, start, y, rows } = grab;
  const shift = y - list.value!.getBoundingClientRect().top - start;
  const top = rows[from].top + shift,
    bottom = top + rows[from].height;
  let to = from;
  rows.forEach((r, i) => {
    const middle = r.top + r.height / 2;
    if (i > from && bottom > middle) to = i;
    if (i < from && top < middle) to = Math.min(to, i);
  });
  held.value = held.value && { ...held.value, shift, to };
}
function step(to: number) {
  const { rows, from } = grab;
  if (to < 0 || to >= rows.length) return;
  const edge = to > from ? rows[to].top + rows[to].height - rows[from].height : rows[to].top;
  held.value = { from, to, shift: edge - rows[from].top, room: rows[from].height, by: "key" };
  said.value = `Number ${to + 1} of ${rows.length}`;
}
function drop(cancel = false) {
  if (!held.value || !list.value) return;
  const { from } = held.value,
    to = cancel ? from : held.value.to;
  settle = { index: to, top: list.value!.children[from].getBoundingClientRect().top, focus: document.activeElement };
  held.value = null;
  said.value = cancel ? `${getName(items[from])} put back.` : `${getName(items[from])} is now number ${to + 1}.`;
  if (to === from) return;
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  onChange(next);
}

/* after a drop the row glides from where you let go into its place */
afterRender(() => {
  const s = settle;
  if (!s || held.value) return;
  settle = null;
  if (s.focus !== document.activeElement) (s.focus as HTMLElement | null)?.focus({ preventScroll: true });
  const el = list.value!.children[s.index];
  const d = s.top - el.getBoundingClientRect().top;
  if (d && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
}, [held, said, () => items, () => label, () => gap]);

/* near the top or bottom of the window, the page scrolls along */
const dragging = computed(() => held.value?.by === "pointer");
useEffect(() => {
  if (!dragging.value) return;
  let frame = 0;
  const edge = () => {
    const { y } = grab;
    const v = y < 60 ? y - 60 : y > innerHeight - 60 ? y - innerHeight + 60 : 0;
    if (v) {
      scrollBy(0, v / 6);
      follow();
    }
    frame = requestAnimationFrame(edge);
  };
  frame = requestAnimationFrame(edge);
  return () => cancelAnimationFrame(frame);
}, [dragging]);

function onKeyDown(e: KeyboardEvent, i: number) {
  const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    if (held.value) drop();
    else lift(i, "key");
  } else if (e.key === "Escape" && held.value) drop(true);
  else if (d) {
    e.preventDefault();
    if (held.value) step(held.value.to + d);
    else list.value!.querySelectorAll<HTMLElement>(".uv-sort-grip")[(i + d + items.length) % items.length].focus();
  }
}
/** what a row's grip needs: <SortGrip v-bind="handle" /> */
const handleOf = (item: T, i: number) => {
  const up = held.value?.from === i;
  return {
    "aria-label": `Move ${getName(item)}`,
    "aria-pressed": up,
    onPointerdown: (e: PointerEvent) => {
      if (e.button || held.value) return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      lift(i, "pointer", e.clientY);
    },
    onPointermove: (e: PointerEvent) => {
      if (up && dragging.value) {
        grab.y = e.clientY;
        follow();
      }
    },
    onPointerup: () => {
      if (dragging.value) drop();
    },
    onPointercancel: () => {
      if (dragging.value) drop(true);
    },
    onKeydown: (e: KeyboardEvent) => onKeyDown(e, i),
    onFocusout: () => {
      if (up && !dragging.value) drop(true);
    },
  };
};
const moved = (i: number) => {
  if (!held.value) return undefined;
  if (i === held.value.from) return `translateY(${held.value.shift}px)`;
  if (i > held.value.from && i <= held.value.to) return `translateY(${-held.value.room - gap}px)`;
  if (i < held.value.from && i >= held.value.to) return `translateY(${held.value.room + gap}px)`;
};
</script>

<template>
  <ol ref="list" class="uv-sort" :aria-label="label" :data-held="held?.by" style="position: relative" :style="{ gap: `${gap}px` }">
    <li v-for="(item, i) in items" :key="getId(item)" :data-up="held?.from === i || undefined" :style="{ transform: moved(i) }">
      <slot :item="item" :index="i" :handle="handleOf(item, i)" />
    </li>
  </ol>
  <span role="status" class="uv-sort-say">{{ said }}</span>
</template>
