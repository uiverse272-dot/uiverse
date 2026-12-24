<script setup lang="ts">
/**
 * Magnetic dot grid. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DotGrid :style="{ minHeight: 480 }"><h1>Your headline</h1></DotGrid>
 *
 * Dots lean toward the pointer and light up near it; a click sends a ripple across. With no pointer a slow idle point
 * keeps it breathing. `speed={0}` holds it still. Colours can be any CSS colour except a `var()`.
 */
import { computed, useTemplateRef } from "vue";
import { follow, GLOW, shades, stage, STEPS } from "./dot-grid";
import { useEffect } from "./effect";
import "./dot-grid.css";

defineOptions({ inheritAttrs: false });
const {
  color = "#c9c9c2",
  glow = GLOW,
  gap = 26,
  size = 1.6,
  reach = 180,
  ripple = true,
  speed = 1,
} = defineProps<{
  /** A dot at rest. */
  color?: string;
  /** From just touched to right under the pointer. */
  glow?: string[];
  /** Space between dots, in pixels. */
  gap?: number;
  /** Radius of a dot at rest. */
  size?: number;
  /** How far the pull reaches, in pixels. */
  reach?: number;
  /** Set to false for no ripple on a click. */
  ripple?: boolean;
  speed?: number;
}>();

const ref = useTemplateRef<HTMLCanvasElement>("ref");
const clock = { current: 0 };
const palette = computed(() => glow.join("|"));

useEffect(() => {
  const canvas = ref.value,
    ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const ink = shades(palette.value.split("|")),
    space = Math.max(6, gap);
  let dots: { x: number; y: number; px: number; py: number }[] = [],
    ripples: { x: number; y: number; t: number }[] = [];
  let W = 0,
    H = 0,
    to: { x: number; y: number } | null = null;

  const { wake, stop } = stage(
    canvas,
    clock,
    () => speed,
    (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = (h % space) / 2 + space / 2; y < h; y += space)
        for (let x = (w % space) / 2 + space / 2; x < w; x += space) dots.push({ x, y, px: x, py: y });
    },
    (t, dt, still) => {
      const ease = still ? 1 : 1 - Math.pow(0.8, dt * 60);
      const tx = to ? to.x : W / 2 + Math.sin(t * 0.7) * W * 0.28,
        ty = to ? to.y : H / 2 + Math.sin(t * 1.4) * H * 0.18;
      ripples = still ? [] : ripples.filter((r) => t - r.t < 1.6);
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        const dx = tx - d.x,
          dy = ty - d.y,
          pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        let ox = dx * pull * 0.28,
          oy = dy * pull * 0.28,
          lit = pull;
        for (const r of ripples) {
          const age = t - r.t,
            far = Math.hypot(d.x - r.x, d.y - r.y) || 1;
          const band = Math.max(0, 1 - Math.abs(far - age * 520) / 50) * (1 - age / 1.6);
          if (!band) continue;
          ox += ((d.x - r.x) / far) * band * 14;
          oy += ((d.y - r.y) / far) * band * 14;
          lit = Math.max(lit, band);
        }
        d.px += (d.x + ox - d.px) * ease;
        d.py += (d.y + oy - d.py) * ease;
        ctx.fillStyle = lit > 0.02 ? ink[Math.round(lit * (STEPS - 1))] : color;
        ctx.beginPath();
        ctx.arc(d.px, d.py, size + lit * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  );
  const unfollow = follow(
    canvas,
    (at) => {
      to = at;
      wake();
    },
    ripple
      ? (at) => {
          ripples.push({ ...at, t: clock.current });
        }
      : undefined,
  );
  return () => {
    stop();
    unfollow();
  };
}, [palette, () => color, () => gap, () => size, () => reach, () => ripple, () => speed]);
</script>

<template>
  <div class="uv-dots" v-bind="$attrs">
    <canvas ref="ref" aria-hidden="true"></canvas>
    <div class="uv-dots-in"><slot /></div>
  </div>
</template>
