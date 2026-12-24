<script setup lang="ts">
/**
 * ASCII field. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <AsciiField :style="{ minHeight: 480 }"><h1>Your headline</h1></AsciiField>
 *
 * Layered waves drawn in characters; the pointer pushes a bright wake through them. Give it a height, or let your
 * content set one. `speed={0}` holds it still. Colours can be any CSS colour except a `var()`.
 */
import { computed, useTemplateRef } from "vue";
import { follow, LEVELS, shades, stage, WAKES, WARM } from "./ascii-field";
import { useEffect } from "./effect";
import "./ascii-field.css";

defineOptions({ inheritAttrs: false });
const {
  colors = WARM,
  wake = "#e3ddd0",
  characters = " .·:-=+*#%@",
  cell = 14,
  reach = 140,
  speed = 1,
} = defineProps<{
  /** From the faintest character to the brightest. */
  colors?: string[];
  /** The colour near the pointer. */
  wake?: string;
  /** Characters from empty to full. The first is never drawn. */
  characters?: string;
  /** Line height of one character, in pixels. */
  cell?: number;
  /** How far the wake reaches, in pixels. */
  reach?: number;
  speed?: number;
}>();

const ref = useTemplateRef<HTMLCanvasElement>("ref");
const clock = { current: 0 };
const palette = computed(() => colors.join("|"));

useEffect(() => {
  const canvas = ref.value,
    ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const ink = shades(palette.value.split("|"), wake),
    ramp = [...characters],
    cw = cell * 0.62;
  let cols = 0,
    rows = 0,
    W = 0,
    H = 0,
    to: { x: number; y: number } | null = null,
    x0 = -1e3,
    y0 = -1e3,
    heat = 0;

  const { wake: redraw, stop } = stage(
    canvas,
    clock,
    () => speed,
    (w, h, dpr) => {
      [W, H] = [w, h];
      cols = Math.ceil(w / cw);
      rows = Math.ceil(h / cell);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
    },
    (time, dt, still) => {
      const t = time * 0.35,
        ease = still ? 1 : 1 - Math.pow(0.88, dt * 60);
      if (to) {
        /* a wake that has died away starts where the pointer is, instead of flying in from its old place */
        if (heat < 0.02) {
          x0 = to.x;
          y0 = to.y;
        }
        x0 += (to.x - x0) * ease;
        y0 += (to.y - y0) * ease;
      }
      heat += ((to ? 1 : 0) - heat) * ease;
      ctx.clearRect(0, 0, W, H);
      for (let y = 0; y < rows; y++) {
        const v = y / rows;
        for (let x = 0; x < cols; x++) {
          const u = x / cols;
          let n =
            Math.sin(u * 7 + t * 3 + Math.sin(v * 5 + t)) + Math.sin(v * 9 - t * 2 + Math.cos(u * 4 - t * 1.3)) + Math.sin((u + v) * 5 + t * 1.7);
          n = (n + 3) / 6;
          const near = Math.max(0, 1 - Math.hypot(x * cw - x0, y * cell - y0) / reach) * heat;
          n = Math.min(1, n * n * 1.2 + near * 0.9);
          const step = Math.floor(n * (ramp.length - 1));
          if (!step) continue;
          ctx.fillStyle = ink[Math.round(near * (WAKES - 1)) * LEVELS + Math.round(n * (LEVELS - 1))];
          ctx.fillText(ramp[step], x * cw, y * cell);
        }
      }
    },
  );
  const unfollow = follow(canvas, (at) => {
    to = at;
    redraw();
  });
  return () => {
    stop();
    unfollow();
  };
}, [palette, () => wake, () => characters, () => cell, () => reach, () => speed]);
</script>

<template>
  <div class="uv-asf" v-bind="$attrs">
    <canvas ref="ref" aria-hidden="true"></canvas>
    <div class="uv-asf-in"><slot /></div>
  </div>
</template>
