<script setup lang="ts">
import { computed, useTemplateRef } from "vue";
import { track } from "./cursor-set";
import { useEffect } from "./effect";
import "./cursor-set.css";

/** Leaves a turning ribbon behind the pointer. */
defineOptions({ inheritAttrs: false });
const {
  idle = false,
  colors = ["#fff0dc", "#ffb39a"],
  width = 24,
} = defineProps<
  {
    /** Move by itself while nobody is pointing at it. */
    idle?: boolean;
  } & { colors?: [string, string]; width?: number }
>();

const box = useTemplateRef<HTMLDivElement>("box");
const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
const made = computed(() => colors);
const front = computed(() => made.value[0]);
const back = computed(() => made.value[1]);
useEffect(() => {
  const el = box.value,
    cv = canvas.value,
    g = cv?.getContext("2d");
  if (!el || !cv || !g) return;
  const trail: [number, number][] = [];
  let n = 0;
  return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
    const k = Math.min(devicePixelRatio || 1, 2),
      W = Math.round(w * k),
      H = Math.round(h * k);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    if (on) trail.push([x, y]);
    if (!on || trail.length > 74) trail.shift();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    for (let i = 1; i < trail.length; i++) {
      const turn = Math.cos(i * 0.22 - n * 0.07);
      g.strokeStyle = turn > 0 ? front.value : back.value;
      g.lineWidth = Math.max(1.5, (width * i * Math.abs(turn)) / trail.length);
      g.beginPath();
      g.moveTo(...trail[i - 1]);
      g.lineTo(...trail[i]);
      g.stroke();
    }
    n++;
  });
}, [() => idle, front, back, () => width]);
</script>

<template>
  <div ref="box" class="uv-cur uv-cur-ribbon" v-bind="$attrs"><canvas ref="canvas" aria-hidden="true"></canvas><slot /></div>
</template>
