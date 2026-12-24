<script setup lang="ts">
import { useTemplateRef } from "vue";
import { useEffect } from "./effect";
import "./pricing-toggle.css";

/** Shows `value`, and counts to it whenever it changes. */
const { value, format = String, ms = 600 } = defineProps<{ value: number; format?: (value: number) => string; ms?: number }>();

const out = useTemplateRef<HTMLSpanElement>("out");
let from = value;
useEffect(() => {
  /* before paint, or the new value would flash first */
  const start = from;
  if (start === value) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    from = value;
    return;
  }
  const t0 = performance.now();
  let frame = 0;
  const step = (t: number) => {
    const k = Math.min(1, Math.max(0, (t - t0) / ms));
    from = k < 1 ? start + (value - start) * (1 - (1 - k) ** 3) : value;
    out.value!.textContent = format(from);
    if (k < 1) frame = requestAnimationFrame(step);
  };
  step(t0);
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}, [() => value, () => ms]);
</script>

<template>
  <span :key="value" ref="out">{{ format(value) }}</span>
</template>
