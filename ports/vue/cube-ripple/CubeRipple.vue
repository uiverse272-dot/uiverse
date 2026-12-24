<script setup lang="ts">
/**
 * Cube ripple. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CubeRipple mode="word" word="HELLO" :style="{ height: 520 }" />
 *
 * A tray of 289 cubes that behaves like water, in plain WebGL. Move across it to leave a wake, press to drop a stone.
 * `mode` is a slow swell, rain, or spelling a word one letter at a time. It has no background of its own,
 * and where WebGL is off the space stays empty.
 */
import { computed, ref, useTemplateRef } from "vue";
import { type CubeRippleMode, cubes, glCanvas, LIFT, MID, rgb, stage, SUNSET, TILT, tray } from "./cube-ripple";
import { useEffect } from "./effect";
import "./cube-ripple.css";

defineOptions({ inheritAttrs: false });
const {
  label = "A square tray of cubes rippling like water",
  mode = "calm",
  word = "HELLO♥",
  colors = SUNSET,
  speed = 1,
} = defineProps<{
  /** What a screen reader hears. */
  label?: string;
  mode?: CubeRippleMode;
  /** Spelled in `word` mode. Any letter or symbol your fonts have. */
  word?: string;
  /** From the bottom of a wave to its top. Any CSS colour except a `var()`. */
  colors?: [string, string, string];
  speed?: number;
}>();

const host = useTemplateRef<HTMLDivElement>("host");
const clock = { current: 0 };
let nudge: (() => void) | undefined;
const live = {
  mode,
  letters: [...word],
  speed,
  inks: [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ],
  fresh: true,
};
const life = ref(0);
const palette = computed(() => colors.join("|"));

/* settings reach the running tray through a ref, so changing one never rebuilds it */
useEffect(() => {
  live.inks = palette.value.split("|").map(rgb);
  nudge?.();
}, [palette]);
useEffect(() => {
  Object.assign(live, { mode, letters: [...word].filter((c) => c.trim()), fresh: true });
  nudge?.();
}, [() => mode, () => word]);
useEffect(() => {
  live.speed = speed;
  nudge?.();
}, [() => speed]);

useEffect(() => {
  const el = host.value;
  if (!el) return;
  let halt = () => {};
  const { canvas, remove } = glCanvas(el, () => {
    halt();
    life.value = life.value + 1;
  });
  const draw = cubes(canvas);
  if (!draw) return remove();
  const water = tray();
  let half: [number, number] = [12, 12],
    calm = false,
    before: number[] | null = null;
  const settle = (n: number) => {
    for (let i = 0; i < n; i++) water.step(0.016, live.mode, live.letters);
  };
  settle(90);
  const { wake, stop } = stage(
    canvas,
    clock,
    () => live.speed,
    (w, h) => {
      const tall = Math.max(10.4, 13 / (w / h));
      half = [(tall * w) / h, tall];
    },
    (_, dt, still) => {
      const now = live;
      calm = still;
      if (now.fresh) {
        water.restart();
        now.fresh = false;
        if (still) settle(100);
      }
      if (!still && dt) water.step(Math.min(0.033, dt * now.speed), now.mode, now.letters);
      draw(water.H, half, now.inks);
    },
  );
  nudge = wake;
  halt = stop;

  /* from the screen to the tray: undo the isometric view on the level where the water rests */
  const cell = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(),
      x = (((e.clientX - r.left) / r.width) * 2 - 1) * half[0],
      y = (1 - ((e.clientY - r.top) / r.height) * 2) * half[1] - LIFT;
    const u = x * Math.SQRT1_2,
      v = (-y / Math.sin(TILT)) * Math.SQRT1_2;
    return [u + v + MID, v - u + MID];
  };
  const move = (e: PointerEvent) => {
    const at = cell(e);
    if (before && !calm) {
      const far = Math.min(Math.hypot(at[0] - before[0], at[1] - before[1]), 2);
      if (far > 0.05) water.drop(at[0], at[1], far * 2.6);
    }
    before = at;
  };
  const gone = () => {
    before = null;
  };
  const press = (e: PointerEvent) => {
    if (!calm && !e.button) {
      const at = cell(e);
      water.drop(at[0], at[1], 17);
    }
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", gone);
  el.addEventListener("pointerdown", press);
  return () => {
    nudge = undefined;
    stop();
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", gone);
    el.removeEventListener("pointerdown", press);
    remove();
  };
}, [life]);
</script>

<template>
  <div role="img" :aria-label="label" class="uv-cube" v-bind="$attrs"><div ref="host"></div></div>
</template>
