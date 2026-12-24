<script setup lang="ts">
import { computed } from "vue";
import { type Series, sum } from "./chart-kit";
import "./chart-kit.css";

const { labels, series, label } = defineProps<{ labels: string[]; series: Series[]; label: string }>();

const high = computed(() => Math.max(1, ...labels.map((_, i) => sum(series.map((s) => s.values[i])))));
const slot = computed(() => 398 / labels.length);
const w = computed(() => Math.min(68, slot.value * 0.6));
const base = 126;

const cxOf = (i: number) => 16 + slot.value * (i + 0.5);
const heightsOf = (i: number) => series.map((s) => (s.hidden ? 0 : (s.values[i] / high.value) * 106));
</script>

<template>
  <div class="uv-chart" dir="ltr">
    <svg
      viewBox="0 0 430 150"
      role="img"
      :aria-label="`${label}. ${labels.map((l, i) => `${l}: ${sum(series.map((s) => (s.hidden ? 0 : s.values[i])))}`).join(', ')}`"
    >
      <g v-for="(l, i) in labels" :key="i">
        <rect
          v-for="(s, k) in series"
          :key="s.name"
          class="uv-chart-seg"
          :x="cxOf(i) - w / 2"
          :width="w"
          height="1"
          :fill="s.color"
          :style="{ transform: `translateY(${base - sum(heightsOf(i).slice(0, k + 1))}px) scaleY(${Math.max(0, heightsOf(i)[k] - 2)})` }"
        >
          <title>{{ `${s.name}: ${s.values[i]}` }}</title>
        </rect>
        <text
          class="uv-chart-seg"
          :x="cxOf(i)"
          text-anchor="middle"
          style="fill: currentColor; font-weight: 600"
          :style="{ transform: `translateY(${base - sum(heightsOf(i)) - 7}px)` }"
        >
          {{ sum(series.map((s) => (s.hidden ? 0 : s.values[i]))).toLocaleString("en") }}
        </text>
        <text :x="cxOf(i)" y="144" text-anchor="middle">{{ l }}</text>
      </g>
      <path d="M16 126.5h398" stroke="var(--_line)" />
    </svg>
  </div>
</template>
