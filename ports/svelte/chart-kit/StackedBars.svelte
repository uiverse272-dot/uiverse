<script lang="ts">
  import { type Series, sum } from "./chart-kit";
  import "./chart-kit.css";

  let { labels, series, label }: { labels: string[]; series: Series[]; label: string } = $props();

  const high = $derived(Math.max(1, ...labels.map((_, i) => sum(series.map((s) => s.values[i])))));
  const slot = $derived(398 / labels.length);
  const w = $derived(Math.min(68, slot * 0.6));
  const base = 126;
</script>

<div class="uv-chart" dir="ltr">
  <svg
    viewBox="0 0 430 150"
    role="img"
    aria-label={`${label}. ${labels.map((l, i) => `${l}: ${sum(series.map((s) => (s.hidden ? 0 : s.values[i])))}`).join(", ")}`}
  >
    {#each labels as l, i}{const cx = $derived(16 + slot * (i + 0.5))}{const heights = $derived(
        series.map((s) => (s.hidden ? 0 : (s.values[i] / high) * 106)),
      )}{const total = $derived(sum(heights))}<g>
        {#each series as s, k (s.name)}{const below = $derived(sum(heights.slice(0, k + 1)))}<rect
            class="uv-chart-seg"
            x={cx - w / 2}
            width={w}
            height="1"
            fill={s.color}
            style:transform={`translateY(${base - below}px) scaleY(${Math.max(0, heights[k] - 2)})`}
          >
            <title>{`${s.name}: ${s.values[i]}`}</title>
          </rect>{/each}<text
          class="uv-chart-seg"
          x={cx}
          text-anchor="middle"
          style="fill: currentColor; font-weight: 600"
          style:transform={`translateY(${base - total - 7}px)`}
        >
          {sum(series.map((s) => (s.hidden ? 0 : s.values[i]))).toLocaleString("en")}
        </text><text x={cx} y="144" text-anchor="middle">{l}</text>
      </g>{/each}<path d="M16 126.5h398" stroke="var(--_line)" />
  </svg>
</div>
