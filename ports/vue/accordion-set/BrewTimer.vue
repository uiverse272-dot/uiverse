<script setup lang="ts">
import { computed, ref } from "vue";
import { FULL, stages } from "./accordion-set";
import { useEffect } from "./effect";
import "./accordion-set.css";

/* counts ten times too fast, so you can watch it work */
const start = ref(0);
const secs = ref(0);
const running = computed(() => start.value > 0 && secs.value < FULL);
useEffect(() => {
  if (!running.value) return;
  const id = setInterval(() => (secs.value = Math.min(FULL, (Date.now() - start.value) / 100)), 100);
  return () => clearInterval(id);
}, [running, start]);
const left = computed(() => Math.ceil(FULL - secs.value));

const onClick = () => {
  const wasRunning = running.value;
  secs.value = 0;
  start.value = wasRunning ? 0 : Date.now();
};
</script>

<template>
  <div style="display: flex; gap: 16px; align-items: center; margin-top: 12px">
    <div
      style="display: grid; place-items: center; width: 92px; height: 92px; flex: none; border-radius: 50%"
      :style="{ background: `radial-gradient(#f6eddc 36px, transparent 37px), conic-gradient(#b0451c ${(secs / FULL) * 360}deg, #d9c8ab 0)` }"
    >
      <b style="font-size: 20px; font-variant-numeric: tabular-nums">{{ Math.floor(left / 60) }}:{{ String(left % 60).padStart(2, "0") }}</b>
    </div>
    <div>
      <b role="status">{{ start ? stages.filter(([s]) => secs >= s).at(-1)![1] : "Ready when you are" }}</b
      ><br /><button
        type="button"
        @click="onClick"
        style="margin-top: 8px; padding: 9px 18px; border: 0; background: #2b1a10; color: #f6eddc; font: inherit; font-weight: 700; cursor: pointer"
      >
        {{ running ? "Stop" : "Start timer" }}
      </button>
    </div>
  </div>
</template>
