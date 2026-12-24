<script setup lang="ts">
/**
 * Marquees that can be stopped. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Marquee label="Our customers" :speed="-46">…</Marquee>
 *
 * An endless row that loops without a jump at any width. Drag or throw it either way; it slows under the pointer, waits
 * while something in it has keyboard focus, and has the pause button accessibility rules ask for. For several rows with
 * one button, control `paused` yourself. With reduced motion it starts paused.
 */
import { computed, ref, useTemplateRef } from "vue";
import { CALM } from "./marquee-set";
import { useEffect, afterRender } from "./effect";
import MarqueeButton from "./MarqueeButton.vue";
import "./marquee-set.css";

defineOptions({ inheritAttrs: false });
const {
  label,
  speed = -46,
  gap = 0,
  lean = false,
  paused = undefined,
} = defineProps<{
  label: string;
  /** Pixels a second. Below zero it runs to the left, above to the right. */
  speed?: number;
  /** Space between items, in pixels. */
  gap?: number;
  /** Lean into the movement when thrown. */
  lean?: boolean;
  /** Set it to control the movement yourself; the built-in button then goes away. */
  paused?: boolean;
}>();

const row = useTemplateRef<HTMLDivElement>("row");
const belt = useTemplateRef<HTMLDivElement>("belt");
let stopped = false;
let nudge: (() => void) | undefined;
const copies = ref(2);
const choice = ref<boolean>();
const calm = ref(false);
useEffect(() => {
  const q = matchMedia(CALM),
    read = () => (calm.value = q.matches);
  read();
  q.addEventListener("change", read);
  return () => q.removeEventListener("change", read);
});
const still = computed(() => paused ?? choice.value ?? calm.value);

useEffect(() => {
  stopped = still.value;
  nudge?.();
}, [still]);

/* the copies are for the eye only: they can be clicked, but Tab goes through the first set alone */
afterRender(() => {
  row.value?.querySelectorAll<HTMLElement>('[aria-hidden="true"] :is(a, button, input, select, textarea, [tabindex])').forEach((el) => {
    el.tabIndex = -1;
  });
}, [copies, choice, calm, () => label, () => speed, () => gap, () => lean, () => paused]);

useEffect(() => {
  const el = row.value,
    strip = belt.value,
    first = strip?.firstElementChild as HTMLElement | null;
  if (!el || !strip || !first) return;
  let raf = 0,
    last = 0,
    seen = false,
    width = 1,
    x = 0,
    extra = 0,
    ease = stopped || matchMedia(CALM).matches ? 0 : 1,
    over = false,
    focused = false;
  let held: { id: number; x: number; t: number; far: number } | null = null;
  const less = matchMedia(CALM);

  const place = () => {
    const at = ((x % width) + width) % width,
      rtl = getComputedStyle(el).direction === "rtl";
    const tilt = lean && !less.matches ? Math.max(-22, Math.min(22, -extra / 60)) : 0;
    strip.style.transform = `translateX(${rtl ? at : at - width}px) skewX(${tilt}deg)`;
  };
  const run = (now: number) => {
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0,
      want = stopped || held || focused ? 0 : over ? 0.3 : 1;
    last = now;
    ease += (want - ease) * (1 - Math.pow(0.92, dt * 60));
    if (!held) {
      x += (speed * ease + extra) * dt;
      extra *= Math.pow(0.965, dt * 60);
    }
    place();
    const moving = held || want || ease > 0.002 || Math.abs(extra) > 1;
    raf = seen && moving ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) {
      last = 0;
      raf = requestAnimationFrame(run);
    }
  };
  nudge = wake;

  const box = new ResizeObserver(() => {
    width = Math.max(1, first.offsetWidth);
    copies.value = Math.min(40, Math.ceil((el.clientWidth * 1.3) / width) + 1);
    place();
  });
  box.observe(el);
  box.observe(first);
  const view = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  });
  view.observe(el);

  const events: Partial<{ [K in keyof HTMLElementEventMap]: (e: HTMLElementEventMap[K]) => void }> = {
    pointerenter: (e) => {
      over = e.pointerType === "mouse";
    },
    pointerleave: () => {
      over = false;
    },
    pointerdown: (e) => {
      if (e.button) return;
      held = { id: e.pointerId, x: e.clientX, t: e.timeStamp, far: 0 };
      extra = 0;
      wake();
    },
    pointermove: (e) => {
      if (held?.id !== e.pointerId) return;
      const d = e.clientX - held.x,
        dt = Math.max(8, e.timeStamp - held.t),
        far = held.far + Math.abs(d);
      /* capture only once it is a drag, so a click still reaches a link */
      if (held.far <= 4 && far > 4) el.setPointerCapture(e.pointerId);
      x += d;
      extra = extra * 0.6 + (d / dt) * 400;
      held = { id: held.id, x: e.clientX, t: e.timeStamp, far };
    },
    pointerup: (e) => {
      if (held && (less.matches || e.timeStamp - held.t > 90)) extra = 0;
      held = null;
      wake();
    },
    pointercancel: () => {
      held = null;
      wake();
    },
    dragstart: (e) => e.preventDefault(),
    focusin: (e) => {
      const target = e.target as HTMLElement;
      if (!target.matches(":focus-visible")) return;
      focused = true;
      const a = target.getBoundingClientRect(),
        b = el.getBoundingClientRect(),
        set = first.getBoundingClientRect();
      /* bring it into the row if the loop has carried it out of sight; the first set never starts later than the row */
      if (a.left < b.left || a.right > b.right) {
        x = getComputedStyle(el).direction === "rtl" ? Math.max(0, set.right - a.right - 24) : width + Math.min(-0.01, set.left - a.left + 24);
        extra = 0;
        place();
      }
      wake();
    },
    focusout: () => {
      focused = false;
      wake();
    },
  };
  for (const [type, on] of Object.entries(events)) el.addEventListener(type, on as EventListener);
  return () => {
    nudge = undefined;
    cancelAnimationFrame(raf);
    box.disconnect();
    view.disconnect();
    for (const [type, on] of Object.entries(events)) el.removeEventListener(type, on as EventListener);
  };
}, [() => speed, () => lean]);
</script>

<template>
  <section :aria-label="label" class="uv-marq">
    <div ref="row" class="uv-marq-row" :style="{ '--_gap': `${gap}px` }" v-bind="$attrs">
      <div ref="belt" class="uv-marq-belt">
        <div v-for="(_, i) in copies" :key="i" class="uv-marq-one" :aria-hidden="i > 0 || undefined"><slot /></div>
      </div>
    </div>
    <MarqueeButton v-if="paused === undefined" :paused="still" @change="(next) => (choice = next)" />
  </section>
</template>
