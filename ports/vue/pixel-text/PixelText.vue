<script setup lang="ts">
/**
 * Pixel text. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <h1><PixelText text="PLAY" /></h1>
 *
 * A word built from square pixels that scatter from the pointer and spring home. Change `text` and the same pixels fly
 * into the new word. Screen readers and search engines get the word itself. Best with up to about eight letters.
 */
import { computed, useTemplateRef } from "vue";
import { follow, lit, type Pixel, stage, TOYS } from "./pixel-text";
import { useEffect } from "./effect";
import "./pixel-text.css";

defineOptions({ inheritAttrs: false });
const {
  text,
  colors = TOYS,
  height = 320,
  reach = 95,
} = defineProps<{
  text: string;
  /** Any CSS colours except a `var()`, dealt out across the pixels. */
  colors?: string[];
  /** Height of the drawing in pixels. The word is scaled to fit inside it. */
  height?: number;
  /** How far the pointer pushes, in pixels. */
  reach?: number;
}>();

const ref = useTemplateRef<HTMLCanvasElement>("ref");
const clock = { current: 0 };
let pixels: Pixel[] = [];
const palette = computed(() => colors.join("|"));

useEffect(() => {
  const canvas = ref.value,
    ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const inks = palette.value.split("|"),
    word = lit(text);
  let W = 0,
    H = 0,
    S = 4,
    to: { x: number; y: number } | null = null,
    owed = 0;

  const { wake, stop } = stage(
    canvas,
    clock,
    () => 1,
    (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.max(1.5, Math.min((w * 0.9) / word.w, (h * 0.8) / word.h));
      if (S > 5) S = Math.floor(S);
      const ox = (w - word.w * S) / 2,
        oy = (h - word.h * S) / 2,
        old = pixels;
      pixels = word.at.map(([x, y], i) => ({
        hx: ox + x * S,
        hy: oy + y * S,
        vx: 0,
        vy: 0,
        c: (x + y * 3) % inks.length,
        x: old[i]?.x ?? Math.random() * w,
        y: old[i]?.y ?? h + 40,
      }));
    },
    (_, dt, still) => {
      if (still)
        for (const p of pixels) {
          p.x = p.hx;
          p.y = p.hy;
          p.vx = p.vy = 0;
        }
      /* the springs are tuned for sixty steps a second, whatever the screen does */
      else
        for (owed = Math.min(4, owed + dt * 60); owed >= 1; owed--)
          for (const p of pixels) {
            if (to) {
              const dx = p.x - to.x,
                dy = p.y - to.y,
                d = Math.hypot(dx, dy) || 1;
              if (d < reach) {
                const push = (1 - (d * d) / (reach * reach)) * 3.2;
                p.vx += (dx / d) * push;
                p.vy += (dy / d) * push;
              }
            }
            p.vx = (p.vx + (p.hx - p.x) * 0.06) * 0.8;
            p.vy = (p.vy + (p.hy - p.y) * 0.06) * 0.8;
            p.x += p.vx;
            p.y += p.vy;
          }
      ctx.clearRect(0, 0, W, H);
      const side = S > 3 ? S - 1 : S * 0.85;
      for (const p of pixels) {
        ctx.fillStyle = inks[p.c];
        ctx.fillRect(p.x, p.y, side, side);
      }
    },
  );
  const unfollow = follow(canvas, (at) => {
    to = at;
    wake();
  });
  return () => {
    stop();
    unfollow();
  };
}, [() => text, palette, () => reach]);
</script>

<template>
  <span class="uv-pxt" :style="{ blockSize: `${height}px` }" v-bind="$attrs"
    ><canvas ref="ref" aria-hidden="true"></canvas><span class="uv-pxt-sr">{{ text }}</span></span
  >
</template>
