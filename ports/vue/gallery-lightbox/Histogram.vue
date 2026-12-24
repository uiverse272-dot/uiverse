<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { type Photo } from "./gallery-lightbox";
import { useEffect } from "./effect";
import "./gallery-lightbox.css";

/** How much of the photo is dark, middling and bright, in each colour. */
const { photo } = defineProps<{ photo: Photo }>();

const paths = shallowRef<string[]>();
const src = computed(() => photo.thumb ?? photo.src);
const shape = computed(() => photo.width / photo.height);
useEffect(() => {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const canvas = document.createElement("canvas"),
      w = (canvas.width = 140),
      h = (canvas.height = Math.max(1, Math.round(140 / shape.value)));
    const pen = canvas.getContext("2d")!;
    pen.drawImage(img, 0, 0, w, h);
    const data = pen.getImageData(0, 0, w, h).data,
      bins = [0, 1, 2].map(() => new Array<number>(64).fill(0));
    for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) bins[c][data[i + c] >> 2]++;
    const soft = bins.map((b) => b.map((v, i) => ((b[i - 1] ?? v) + v * 2 + (b[i + 1] ?? v)) / 4));
    const top = soft.flat().sort((a, b) => a - b)[188] || 1; /* a few spikes may run off the top */
    paths.value = soft.map(
      (b) => `M0 72${b.map((v, i) => `L${((i / 63) * 256).toFixed(1)} ${(72 - Math.min(1, v / top) * 66).toFixed(1)}`).join("")}L256 72Z`,
    );
  };
  img.onerror = () => (paths.value = []);
  img.src = src.value;
  return () => {
    img.onload = img.onerror = null;
  };
}, [src, shape]);
</script>

<template>
  <svg v-if="!(paths && !paths.length)" class="uv-gal-histo" viewBox="0 0 256 72" preserveAspectRatio="none" aria-hidden="true">
    <path v-for="(d, i) in paths" :key="i" :d="d" :fill="['#d9584f', '#4fae74', '#4a84d9'][i]" />
  </svg>
</template>
