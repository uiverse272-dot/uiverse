<script lang="ts">
  import { type Series, sum } from "./chart-kit";
  import "./chart-kit.css";

  let { series, unit, label }: { series: Series[]; unit: string; label: string } = $props();

  const parts = $derived(series.map((s) => (s.hidden ? 0 : sum(s.values))));
  const all = $derived(sum(parts));
  const ring = 2 * Math.PI * 48;
  const gap = $derived(parts.filter(Boolean).length > 1 ? 3 : 0);
</script>

<div class="uv-chart uv-chart-donut" dir="ltr">
  <svg
    viewBox="0 0 120 120"
    role="img"
    aria-label={`${label}. ${series.map((s, i) => `${s.name}: ${Math.round((parts[i] / (all || 1)) * 100)}%`).join(", ")}`}
  >
    {#each series as s, i (s.name)}<circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke={s.color}
        stroke-width="15"
        transform="rotate(-90 60 60)"
        stroke-dasharray={`${Math.max(0, (parts[i] / (all || 1)) * ring - gap)} ${ring}`}
        stroke-dashoffset={-(sum(parts.slice(0, i)) / (all || 1)) * ring}
      />{/each}
  </svg>
  <div><b>{all.toLocaleString("en")}</b>{unit}</div>
</div>
