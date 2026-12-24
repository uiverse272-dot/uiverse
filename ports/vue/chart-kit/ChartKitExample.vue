<script setup lang="ts">
import { computed, shallowRef } from "vue";
import { type Series, sum } from "./chart-kit";
import ChartLegend from "./ChartLegend.vue";
import Donut from "./Donut.vue";
import LineChart from "./LineChart.vue";
import RankList from "./RankList.vue";
import StackedBars from "./StackedBars.vue";
import "./chart-kit.css";

const channels: Series[] = [
  { name: "Web shop", color: "#2f6fed", values: [42, 48, 45, 57, 61, 58, 69, 74, 71, 83, 88, 96] },
  { name: "Markets", color: "#e0752d", values: [30, 26, 38, 34, 29, 44, 40, 37, 52, 46, 41, 49] },
  { name: "Wholesale", color: "#1f9d78", values: [18, 18, 22, 21, 25, 24, 24, 30, 29, 33, 32, 36] },
];
const weeks = ["4 Jan", "11 Jan", "18 Jan", "25 Jan", "1 Feb", "8 Feb", "15 Feb", "22 Feb", "1 Mar", "8 Mar", "15 Mar", "22 Mar"];
const best: [string, number[]][] = [
  ["Rust mug", [94, 61, 40]],
  ["Ash bowl", [120, 38, 22]],
  ["Tall vase", [57, 44, 30]],
  ["Salt pinch", [38, 52, 11]],
  ["Side plate", [41, 12, 34]],
];

const off = shallowRef<string[]>([]);
const series = computed(() => channels.map((c) => ({ ...c, hidden: off.value.includes(c.name) })));
const months = computed(() => series.value.map((c) => ({ ...c, values: [0, 4, 8].map((i) => sum(c.values.slice(i, i + 4))) })));
const card = { minWidth: 0, padding: "14px 16px", border: "1px solid #e4e4df", borderRadius: "8px", background: "#fff" };
const h = { margin: "0 0 10px", fontSize: "13px", fontWeight: 600 };
</script>

<template>
  <div
    style="
      display: grid;
      gap: 12px;
      max-width: 800px;
      padding: 18px;
      border-radius: 12px;
      background: #f3f3f0;
      color: #191919;
      font:
        13px/1.35 &quot;Helvetica Neue&quot;,
        Arial,
        sans-serif;
    "
  >
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px">
      <h2 style="margin: 0; font-size: 20px; font-weight: 600">Kiln &amp; Co. orders</h2>
      <ChartLegend label="Show channels" :series="series" @toggle="(n) => (off = off.includes(n) ? off.filter((o) => o !== n) : [...off, n])" />
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 12px">
      <section :style="card">
        <h3 :style="h">Orders per week</h3>
        <LineChart label="Orders per week" :labels="weeks" :series="series" />
      </section>
      <section :style="card">
        <h3 :style="h">Where they come from</h3>
        <Donut label="Orders by channel" unit="orders" :series="series" />
      </section>
      <section :style="card">
        <h3 :style="h">Orders by month</h3>
        <StackedBars label="Orders by month" :labels="['January', 'February', 'March']" :series="months" />
      </section>
      <section :style="card">
        <h3 :style="h">Best sellers</h3>
        <RankList :max="195" :items="best.map(([name, by]) => ({ name, value: sum(by.filter((_, i) => !series[i].hidden)) }))" />
      </section>
    </div>
  </div>
</template>
