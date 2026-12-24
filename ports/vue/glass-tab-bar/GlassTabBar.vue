<script setup lang="ts">
/**
 * Liquid glass tab bar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <GlassTabBar :items="[{ value: 'today', label: 'Today', icon: Basket }]" :value="tab" @change="(v) => (tab = v)" panelId="page" />
 *
 * Slide the lens with a finger, tap, or use the arrow keys. Put it in a fixed or absolute box over
 * your page. `glass(element)` gives any other element the same rim. Chrome and Edge bend the view
 * behind it, other browsers get frosted glass. An ancestor with opacity or a filter stops both.
 */
import { computed, ref, useTemplateRef } from "vue";
import { glass } from "./glass-tab-bar";
import { RichText } from "./rich";
import type { GlassTab } from "./types";
import { useEffect } from "./effect";
import "./glass-tab-bar.css";

const {
  items,
  value,
  onChange,
  label = "Sections",
  panelId,
} = defineProps<{
  items: GlassTab[];
  value: string;
  onChange: (value: string) => void;
  /** names the bar for screen readers */
  label?: string;
  /** id of the element with role="tabpanel" that these tabs change */
  panelId?: string;
}>();

const at = computed(() =>
  Math.max(
    0,
    items.findIndex((t) => t.value === value),
  ),
);
const first = ref(at.value);
const held = ref(false);
const bar = useTemplateRef<HTMLDivElement>("bar");
const lens = useTemplateRef<HTMLSpanElement>("lens");
let go: (goal: number, held: boolean) => void = null!;
useEffect(() => glass(bar.value!, { rim: 30, pull: 74, blur: 1.4 }));

/* a spring, in tabs per second; the lens stretches with its speed */
useEffect(() => {
  let x = first.value,
    v = 0,
    goal = first.value,
    lift = 1,
    frame = 0,
    last = 0;
  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    v += (285 * (goal - x) - 19.7 * v) * dt;
    x += v * dt;
    const done = matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(goal - x) + Math.abs(v) < 0.005;
    if (done) {
      x = goal;
      v = 0;
    }
    const stretch = Math.min(Math.abs(v) * 0.04, 0.34);
    lens.value!.style.setProperty("--_at", String(x));
    lens.value!.style.scale = `${lift + stretch} ${lift - stretch / 2}`;
    frame = done ? 0 : requestAnimationFrame(step);
  };
  go = (to, up) => {
    goal = to;
    lift = up ? 1.1 : 1;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  return () => cancelAnimationFrame(frame);
}, [first]);
useEffect(() => {
  if (!held.value) go?.(at.value, false);
}, [at, held]);

const pick = (i: number) => {
  bar.value!.querySelectorAll<HTMLElement>("[role=tab]")[i].focus({ preventScroll: true });
  if (i !== at.value) onChange(items[i].value);
};
/* where the finger is, in tabs from the start of the bar */
const under = (e: PointerEvent) => {
  const r = bar.value!.getBoundingClientRect(),
    rtl = getComputedStyle(bar.value!).direction === "rtl";
  const i = ((rtl ? r.right - e.clientX : e.clientX - r.left) - 6) / ((r.width - 12) / items.length) - 0.5;
  return Math.max(0, Math.min(items.length - 1, i));
};
const onKeyDown = (e: KeyboardEvent) => {
  const flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
    n = items.length;
  const to = { ArrowLeft: (at.value - flip + n) % n, ArrowRight: (at.value + flip + n) % n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  pick(to);
};

const onPointerdown = (e: PointerEvent) => {
  if (e.button || !e.isPrimary) return;
  (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  held.value = true;
  go?.(under(e), true);
};
</script>

<template>
  <div
    ref="bar"
    class="uv-glass"
    role="tablist"
    :aria-label="label"
    :style="{ '--_n': items.length }"
    @keydown="onKeyDown"
    @pointerdown="onPointerdown"
    @pointermove="(e) => held && go?.(under(e), true)"
    @pointerup="
      (e) => {
        if (held) {
          held = false;
          pick(Math.round(under(e)));
        }
      }
    "
    @lostpointer.capture="held = false"
  >
    <span ref="lens" class="uv-glass-lens" role="presentation" :style="{ '--_at': first }"></span
    ><button
      v-for="(t, i) in items"
      :key="t.value"
      type="button"
      role="tab"
      :aria-selected="i === at"
      :aria-controls="panelId"
      :tabindex="i === at ? 0 : -1"
      @click="pick(i)"
    >
      <RichText :of="t.icon" /><span>{{ t.label }}</span>
    </button>
  </div>
</template>
