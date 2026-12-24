<script setup lang="ts">
/**
 * Slat ribbon. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SlatRibbon :colors="['#eec04f', '#0d6b57']" :twists="3" :slats="220" :style="{ height: 480 }" />
 *
 * A ribbon of metal slats that twists around itself forever, in plain WebGL. Drag to turn it; it keeps its momentum.
 * New twists and colours glide in. It has no background of its own,
 * and where WebGL is off the space stays empty. Colours can be any CSS colour except a `var()`.
 */
import { computed, ref, useTemplateRef } from "vue";
import { BRASS, clamp, glCanvas, MOST, rgb, ribbon, stage } from "./slat-ribbon";
import { useEffect } from "./effect";
import "./slat-ribbon.css";

defineOptions({ inheritAttrs: false });
const {
  label = "A turning ribbon of metal slats",
  colors = BRASS,
  twists = 3,
  slats = 220,
  speed = 1,
} = defineProps<{
  /** What a screen reader hears. */
  label?: string;
  /** The metal on one edge and on the other. */
  colors?: [string, string];
  /** Half turns round the loop, 0 to 8. */
  twists?: number;
  /** 24 to 320. */
  slats?: number;
  speed?: number;
}>();

const host = useTemplateRef<HTMLDivElement>("host");
const clock = { current: 2 };
let nudge: (() => void) | undefined;
const live = { a: [1, 1, 1], b: [1, 1, 1], twists, slats, speed };
const pose = { turn: 0.5, tilt: -0.55 };
const life = ref(0);
const made = computed(() => colors);
const a = computed(() => made.value[0]);
const b = computed(() => made.value[1]);

/* settings reach the running ribbon through a ref, so a slider never rebuilds it */
useEffect(() => {
  Object.assign(live, { a: rgb(a.value), b: rgb(b.value) });
  nudge?.();
}, [a, b]);
useEffect(() => {
  Object.assign(live, { twists: clamp(twists, 0, 8), slats: clamp(slats, 24, MOST), speed });
  nudge?.();
}, [() => twists, () => slats, () => speed]);

useEffect(() => {
  const el = host.value;
  if (!el) return;
  let halt = () => {};
  const { canvas, remove } = glCanvas(el, () => {
    halt();
    life.value = life.value + 1;
  });
  const draw = ribbon(canvas);
  if (!draw) return remove();
  const at = pose;
  let { a: inkA, b: inkB, twists: twist } = live,
    vx = 0,
    vy = 0,
    grab: { x: number; y: number; t: number; id: number } | null = null;
  const { wake, stop } = stage(
    canvas,
    clock,
    () => live.speed,
    () => {},
    (time, dt, still) => {
      const now = live,
        k = still ? 1 : 1 - Math.exp(-dt * 5),
        slow = Math.exp(-dt * 1.6);
      const glide = (from: number[], to: number[]) => from.map((v, i) => v + (to[i] - v) * k);
      twist += (now.twists - twist) * k;
      inkA = glide(inkA, now.a);
      inkB = glide(inkB, now.b);
      if (!grab && !still) {
        at.turn += (vy + 0.16 * now.speed) * dt;
        at.tilt = clamp(at.tilt + vx * dt, -1.4, 1.4);
        vy *= slow;
        vx *= slow;
      }
      draw({ ...at, slats: now.slats, twist, time, a: inkA, b: inkB });
    },
  );
  nudge = wake;
  halt = stop;

  const down = (e: PointerEvent) => {
    if (e.button) return;
    el.setPointerCapture(e.pointerId);
    grab = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
    vx = vy = 0;
  };
  const move = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return;
    const dx = (e.clientX - grab.x) * 0.008,
      dy = (e.clientY - grab.y) * 0.008,
      dt = Math.max((e.timeStamp - grab.t) / 1000, 0.008);
    at.turn += dx;
    at.tilt = clamp(at.tilt + dy, -1.4, 1.4);
    vy = clamp(dx / dt, -6, 6);
    vx = clamp(dy / dt, -6, 6);
    grab = { ...grab, x: e.clientX, y: e.clientY, t: e.timeStamp };
    wake();
  };
  /* held still before letting go: no throw */
  const up = (e: PointerEvent) => {
    if (grab?.id !== e.pointerId) return;
    if (e.timeStamp - grab.t > 80) vx = vy = 0;
    grab = null;
  };
  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  return () => {
    nudge = undefined;
    stop();
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    remove();
  };
}, [life]);
</script>

<template>
  <div role="img" :aria-label="label" class="uv-slat" v-bind="$attrs"><div ref="host"></div></div>
</template>
