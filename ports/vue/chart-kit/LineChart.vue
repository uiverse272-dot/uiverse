<script setup lang="ts">
/**
 * Chart set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   const series = [{ name: "Web shop", color: "#2f6fed", values: [42, 48, 45] }];
 *   <LineChart label="Orders per week" :labels="['4 Jan', '11 Jan', '18 Jan']" :series="series" />
 *
 * Line, stacked bars, donut and ranked list, drawn in plain SVG. Set `hidden` on a series and every
 * chart that shares it redraws. The line reads out with the arrow keys and carries a data table.
 */
import { computed, ref } from "vue";
import { B, H, L, niceMax, R, type Series, T, W } from "./chart-kit";
import "./chart-kit.css";

const { labels, series, label } = defineProps<{ labels: string[]; series: Series[]; label: string }>();

const at = ref<number | null>(null);
const live = computed(() => series.filter((s) => !s.hidden));
const last = computed(() => labels.length - 1);
const peak = computed(() => niceMax(Math.max(0, ...live.value.flatMap((s) => s.values))));
const x = (i: number) => L + (i * (R - L)) / Math.max(1, last.value);
const y = (v: number) => B - (v / peak.value) * (B - T);
const dot = computed(() => at.value ?? last.value);
/* about four labels fit; the last one always shows */
const every = computed(() => Math.ceil(labels.length / 3.5));
const ticks = computed(() =>
  labels.map((_, i) => i).filter((i) => i === last.value || (i % every.value === 0 && last.value - i >= every.value * 0.7)),
);

const onKeydown = (e: KeyboardEvent) => {
  const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!d) return;
  e.preventDefault();
  at.value = Math.max(0, Math.min(last.value, (at.value ?? (d > 0 ? -1 : last.value + 1)) + d));
};
</script>

<template>
  <div class="uv-chart" dir="ltr">
    <svg
      :viewBox="`0 0 ${W} ${H}`"
      :tabindex="0"
      role="img"
      :aria-label="`${label}. Use the arrow keys to read each point.`"
      @pointermove="
        (e) => {
          const b = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          at = Math.max(0, Math.min(last, Math.round((((e.clientX - b.left) / b.width) * W - L) / ((R - L) / Math.max(1, last)))));
        }
      "
      @pointerleave="at = null"
      @focusout="at = null"
      @keydown="onKeydown"
    >
      <g v-for="t in [0, 0.5, 1]" :key="t">
        <path :d="`M${L} ${y(peak * t)}H${R}`" stroke="var(--_line)" />
        <text :x="L - 8" :y="y(peak * t) + 4" text-anchor="end">{{ (peak * t).toLocaleString("en") }}</text>
      </g>
      <text v-for="i in ticks" :key="i" :x="x(i)" :y="H - 6" :text-anchor="i === last ? 'end' : i ? 'middle' : 'start'">{{ labels[i] }}</text>
      <path v-if="at !== null && live.length" :d="`M${x(at)} ${T - 4}V${B}`" stroke="#191919" stroke-dasharray="3 3" />
      <g v-for="s in live" :key="s.name">
        <path
          :d="`M${s.values.map((v, i) => `${x(i)} ${y(v)}`).join('L')}`"
          fill="none"
          :stroke="s.color"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <circle :cx="x(dot)" :cy="y(s.values[dot])" r="4.5" :fill="s.color" stroke="#fff" stroke-width="2" />
      </g>
    </svg>
    <div
      v-if="at !== null && live.length"
      class="uv-chart-tip"
      role="status"
      :style="x(at) > W * 0.6 ? { right: `calc(${100 - (x(at) / W) * 100}% + 12px)` } : { left: `calc(${(x(at) / W) * 100}% + 12px)` }"
    >
      <b>{{ labels[at] }}</b>
      <div v-for="s in live" :key="s.name">
        <i :style="{ background: s.color }"></i>{{ s.name }}<span>{{ s.values[at] }}</span>
      </div>
    </div>
    <table>
      <caption>
        {{
          label
        }}
      </caption>
      <thead>
        <tr>
          <td></td>
          <th v-for="s in series" :key="s.name" scope="col">{{ s.name }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(l, i) in labels" :key="l">
          <th scope="row">{{ l }}</th>
          <td v-for="s in series" :key="s.name">{{ s.values[i] }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
