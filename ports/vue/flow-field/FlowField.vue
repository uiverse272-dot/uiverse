<script setup lang="ts">
/**
 * Flow field. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FlowField background="#0d0b14" :colors="['#ff6b6b', '#ffd166']" :seed="3" :style="{ minHeight: 480 }" />
 *
 * Particles follow an angle field and leave fading trails, like ink in a current. A new `seed` or new colours start it
 * afresh. `speed={0}` and reduced motion show a finished, still drawing. Colours can be any CSS colour except a `var()`.
 */
import { computed, useTemplateRef } from "vue";
import { EMBER, stage } from "./flow-field";
import { useEffect } from "./effect";
import "./flow-field.css";

defineOptions({ inheritAttrs: false });
const {
  background = "#0d0b14",
  colors = EMBER,
  seed = 7,
  density = 1,
  speed = 1,
} = defineProps<{
  /** Must be solid: it is also the wash that fades the trails. */
  background?: string;
  /** The inks. */
  colors?: string[];
  /** Another number, another current. */
  seed?: number;
  /** 1 is about one particle for every 260 square pixels, 2600 at most. */
  density?: number;
  speed?: number;
}>();

const ref = useTemplateRef<HTMLCanvasElement>("ref");
const clock = { current: 0 };
const palette = computed(() => colors.join("|"));

useEffect(() => {
  const canvas = ref.value,
    ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;
  const inks = palette.value.split("|");
  let W = 0,
    H = 0,
    owed = 0,
    fresh = true,
    parts: ReturnType<typeof spawn>[] = [];
  const spawn = () => ({ x: Math.random() * W, y: Math.random() * H, life: 60 + Math.random() * 200, ink: Math.floor(Math.random() * inks.length) });
  const angle = (x: number, y: number) =>
    (Math.sin(x * 0.0021 + seed) +
      Math.sin(y * 0.0027 - seed * 1.3) +
      Math.sin((x + y) * 0.0013 + seed * 0.7) +
      Math.sin(Math.hypot(x - W / 2, y - H / 2) * 0.004 - seed)) *
    Math.PI *
    0.6;
  const step = () => {
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.75;
    /* one path per ink: a few strokes a frame instead of thousands */
    const paths = inks.map(() => new Path2D());
    for (const p of parts) {
      const a = angle(p.x, p.y),
        nx = p.x + Math.cos(a) * 1.6,
        ny = p.y + Math.sin(a) * 1.6;
      paths[p.ink].moveTo(p.x, p.y);
      paths[p.ink].lineTo(nx, ny);
      p.x = nx;
      p.y = ny;
      if (--p.life < 0 || nx < 0 || ny < 0 || nx > W || ny > H) Object.assign(p, spawn());
    }
    paths.forEach((path, i) => {
      ctx.strokeStyle = inks[i];
      ctx.stroke(path);
    });
  };

  const { stop } = stage(
    canvas,
    clock,
    () => speed,
    (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      parts = Array.from({ length: Math.min(2600, Math.floor((w * h * density) / 260)) }, spawn);
      fresh = true;
    },
    (_, dt, still) => {
      if (still) {
        if (fresh) for (let i = 0; i < 240; i++) step();
        fresh = false;
        return;
      }
      fresh = false;
      for (owed += dt * 60 * speed; owed >= 1; owed--) step();
    },
  );
  return stop;
}, [palette, () => background, () => seed, () => density, () => speed]);
</script>

<template>
  <div class="uv-flow" :style="{ background: background }" v-bind="$attrs">
    <canvas ref="ref" aria-hidden="true"></canvas>
    <div class="uv-flow-in"><slot /></div>
  </div>
</template>
