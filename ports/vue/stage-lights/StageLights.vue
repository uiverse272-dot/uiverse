<script setup lang="ts">
/**
 * Stage light background. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <StageLights :colors="['#ffb347', '#ff5a36', '#ffe9c4']" :haze="55" :beam="38"><h1>Opening night</h1></StageLights>
 *
 * Three spotlights cut through haze, sway a little and swing round to follow the pointer. One WebGL shader; where WebGL
 * is off you get a plain warm glow. `speed={0}` and reduced motion hold it still. Colours: any CSS colour except a `var()`.
 */
import { computed, ref, useTemplateRef } from "vue";
import { AMBER, follow, glCanvas, LIGHTS, rgb, shader, stage } from "./stage-lights";
import { useEffect } from "./effect";
import "./stage-lights.css";

defineOptions({ inheritAttrs: false });
const {
  colors = AMBER,
  haze = 55,
  beam = 38,
  speed = 1,
} = defineProps<{
  /** Middle, left and right lamp. */
  colors?: [string, string, string];
  /** How smoky the room is, 0 to 100. */
  haze?: number;
  /** How wide the beams are, 0 to 100. */
  beam?: number;
  speed?: number;
}>();

const host = useTemplateRef<HTMLDivElement>("host");
const clock = { current: 6 };
let nudge: (() => void) | undefined;
const live = {
  gels: [
    [1, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ],
  haze,
  beam,
  speed,
};
const life = ref(0);
const palette = computed(() => colors.join("|"));

/* settings reach the running shader through a ref, so a slider never rebuilds it */
useEffect(() => {
  live.gels = palette.value.split("|").map((c) => rgb(c).map((v) => v ** 2.2));
  nudge?.();
}, [palette]);
useEffect(() => {
  Object.assign(live, { haze, beam, speed });
  nudge?.();
}, [() => haze, () => beam, () => speed]);

useEffect(() => {
  if (!host.value) return;
  let halt = () => {};
  const { canvas, remove } = glCanvas(host.value, () => {
    halt();
    life.value = life.value + 1;
  });
  const paint = shader(canvas, LIGHTS);
  if (!paint) return remove();
  let dye = live.gels,
    aim = 0.5,
    to: number | null = null,
    owed = 1,
    width = 1;
  const { wake, stop } = stage(
    canvas,
    clock,
    () => live.speed,
    (w) => {
      width = w;
      owed = 1;
    },
    (t, dt, still) => {
      const now = live;
      owed += dt;
      /* smoke doesn't need more than forty frames a second */
      if (!still && owed < 0.024) return;
      const near = still ? 1 : 1 - Math.pow(0.95, owed * 60);
      aim += ((to ?? 0.5 + Math.sin(t * 0.28) * 0.14) - aim) * near;
      dye = dye.map((c, i) => c.map((v, j) => v + (now.gels[i][j] - v) * near));
      owed = 0;
      paint({ time: t, aim: [aim, 0], haze: now.haze / 100, wide: 0.06 + (now.beam / 100) * 0.3, a: dye[0], b: dye[1], c: dye[2] });
    },
    1.5,
    1500,
  );
  nudge = wake;
  halt = stop;
  const unfollow = follow(canvas, (at) => {
    to = at && at.x / width;
    wake();
  });
  return () => {
    nudge = undefined;
    stop();
    unfollow();
    remove();
  };
}, [life]);
</script>

<template>
  <div class="uv-stlt" v-bind="$attrs">
    <div ref="host" class="uv-stlt-sky" aria-hidden="true"></div>
    <div class="uv-stlt-in"><slot /></div>
  </div>
</template>
