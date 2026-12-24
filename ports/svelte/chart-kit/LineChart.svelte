<script lang="ts">
  /**
   * Chart set. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   const series = [{ name: "Web shop", color: "#2f6fed", values: [42, 48, 45] }];
   *   <LineChart label="Orders per week" labels={["4 Jan", "11 Jan", "18 Jan"]} {series} />
   *
   * Line, stacked bars, donut and ranked list, drawn in plain SVG. Set `hidden` on a series and every
   * chart that shares it redraws. The line reads out with the arrow keys and carries a data table.
   */
  import { B, H, L, niceMax, R, type Series, T, W } from "./chart-kit";
  import { toCss } from "./style";
  import "./chart-kit.css";

  let { labels, series, label }: { labels: string[]; series: Series[]; label: string } = $props();

  let at = $state<number | null>(null);
  const live = $derived(series.filter((s) => !s.hidden));
  const last = $derived(labels.length - 1);
  const peak = $derived(niceMax(Math.max(0, ...live.flatMap((s) => s.values))));
  const x = (i: number) => L + (i * (R - L)) / Math.max(1, last);
  const y = (v: number) => B - (v / peak) * (B - T);
  const dot = $derived(at ?? last);
  /* about four labels fit; the last one always shows */
  const every = $derived(Math.ceil(labels.length / 3.5));
  const ticks = $derived(labels.map((_, i) => i).filter((i) => i === last || (i % every === 0 && last - i >= every * 0.7)));
</script>

<div class="uv-chart" dir="ltr">
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <svg
    viewBox={`0 0 ${W} ${H}`}
    tabindex={0}
    role="img"
    aria-label={`${label}. Use the arrow keys to read each point.`}
    onpointermove={(e) => {
      const b = e.currentTarget.getBoundingClientRect();
      at = Math.max(0, Math.min(last, Math.round((((e.clientX - b.left) / b.width) * W - L) / ((R - L) / Math.max(1, last)))));
    }}
    onpointerleave={() => (at = null)}
    onfocusout={() => (at = null)}
    onkeydown={(e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      at = Math.max(0, Math.min(last, (at ?? (d > 0 ? -1 : last + 1)) + d));
    }}
  >
    {#each [0, 0.5, 1] as t (t)}<g>
        <path d={`M${L} ${y(peak * t)}H${R}`} stroke="var(--_line)" /><text x={L - 8} y={y(peak * t) + 4} text-anchor="end">
          {(peak * t).toLocaleString("en")}
        </text>
      </g>{/each}{#each ticks as i (i)}<text x={x(i)} y={H - 6} text-anchor={i === last ? "end" : i ? "middle" : "start"}>
        {labels[i]}
      </text>{/each}{#if at !== null && live.length}<path
        d={`M${x(at)} ${T - 4}V${B}`}
        stroke="#191919"
        stroke-dasharray="3 3"
      />{/if}{#each live as s (s.name)}<g>
        <path
          d={`M${s.values.map((v, i) => `${x(i)} ${y(v)}`).join("L")}`}
          fill="none"
          stroke={s.color}
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        /><circle cx={x(dot)} cy={y(s.values[dot])} r="4.5" fill={s.color} stroke="#fff" stroke-width="2" />
      </g>{/each}
  </svg>{#if at !== null && live.length}<div
      class="uv-chart-tip"
      role="status"
      style={toCss(x(at) > W * 0.6 ? { right: `calc(${100 - (x(at) / W) * 100}% + 12px)` } : { left: `calc(${(x(at) / W) * 100}% + 12px)` })}
    >
      <b>{labels[at]}</b>{#each live as s (s.name)}<div><i style:background={s.color}></i>{s.name}<span>{s.values[at]}</span></div>{/each}
    </div>{/if}
  <table>
    <caption>{label}</caption><thead>
      <tr>
        <td></td>{#each series as s (s.name)}<th scope="col">{s.name}</th>{/each}
      </tr>
    </thead><tbody>
      {#each labels as l, i (l)}<tr>
          <th scope="row">{l}</th>{#each series as s (s.name)}<td>{s.values[i]}</td>{/each}
        </tr>{/each}
    </tbody>
  </table>
</div>
