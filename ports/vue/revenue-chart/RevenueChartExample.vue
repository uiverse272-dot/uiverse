<script setup lang="ts">
import { ref } from "vue";
import { add, type Metric, type Point } from "./revenue-chart";
import RevenueChart from "./RevenueChart.vue";
import "./revenue-chart.css";

/* ---- made-up sales of a made-up shop ---- */
const text = (utc: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(utc);
const day = (n: number) => text(Date.UTC(2026, 9, 5 + n), { day: "numeric", month: "short" }),
  weekday = (n: number) => `${text(Date.UTC(2026, 9, 5 + n), { weekday: "short" })} ${day(n)}`;
const month = (n: number, o: Intl.DateTimeFormatOptions) => text(Date.UTC(2025, 10 + n, 1), { month: "short", ...o });
const dollars =
  (digits = 0) =>
  (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
const brief = (v: number) => (Math.abs(v) >= 1000 ? `${v / 1000}K` : String(v));
const wave = (count: number, base: number, seed: number) =>
  Array.from({ length: count }, (_, i) =>
    Math.round(base * [0.9, 0.95, 1.1, 1.05, 1.35, 1.45, 1][(i + seed) % 7] * (0.92 + ((i * 7919 + seed * 31) % 17) / 100)),
  );
function sample(count: number, base: number, sale: number[]): Metric[] {
  const orders = wave(count, base, 0).map((v, i) => Math.round(v * (sale[i - 18] ?? 1))),
    old = wave(count, base * 0.88, 3);
  const money = orders.map((v, i) => Math.round(v * (sale[i - 18] ? 33 : 40 + (i % 3)))),
    oldMoney = old.map((v, i) => v * (41 + (i % 2)));
  return [
    { id: "revenue", name: "Revenue", values: money, before: oldMoney, format: dollars(), short: (v) => `$${brief(v)}` },
    { id: "orders", name: "Orders", values: orders, before: old, short: brief },
    {
      id: "average",
      name: "Avg. order",
      values: money.map((v, i) => v / orders[i]),
      before: oldMoney.map((v, i) => v / old[i]),
      total: add(money) / add(orders),
      totalBefore: add(oldMoney) / add(old),
      format: dollars(2),
      short: (v) => `$${v}`,
    },
  ];
}
const data = {
  days: {
    current: "5 Oct to 3 Nov",
    previous: "5 Sep to 4 Oct",
    metrics: sample(30, 42, [2.1, 2.9, 1.9]),
    points: Array.from({ length: 30 }, (_, i): Point => ({ label: day(i), name: weekday(i), before: weekday(i - 30) })),
    note: { at: 19, title: "Autumn sale, 23 to 25 Oct", body: "25% off beans and gift boxes. More orders than usual, but smaller ones." },
  },
  months: {
    current: "Nov 2025 to Oct 2026",
    previous: "Nov 2024 to Oct 2025",
    metrics: sample(12, 1250, []),
    note: undefined,
    points: Array.from({ length: 12 }, (_, i): Point => ({
      label: month(i, {}),
      name: month(i, { year: "numeric" }),
      before: month(i - 12, { year: "numeric" }),
    })),
  },
};

const period = ref<string>("days");
</script>

<template>
  <div
    style="padding: 14px; border-radius: 16px; background: #edf0ec; font-family: &quot;Avenir Next&quot;, &quot;Segoe UI&quot;, system-ui, sans-serif"
  >
    <RevenueChart
      title="Sales"
      subtitle="Harrow Lane Coffee, all channels"
      v-bind="data[period as keyof typeof data]"
      :periods="[
        { id: 'days', name: 'Last 30 days' },
        { id: 'months', name: 'Last 12 months' },
      ]"
      :period="period"
      @period-change="(next) => (period = next)"
    />
  </div>
</template>
