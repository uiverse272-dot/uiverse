<script lang="ts">
  /**
   * Revenue chart. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <RevenueChart title="Sales" points={[{ label: "5 Oct" }, { label: "6 Oct" }]} current="This week" previous="Last week"
   *     metrics={[{ id: "revenue", name: "Revenue", values: [1420, 1505], before: [1310, 1580], format: (v) => `$${v}` }]} />
   *
   * Tabs switch the metric, the buttons turn bars into a line, and the dashed line is the period before. The scale
   * fits any numbers, below zero too. Pointer or arrow keys read each point, and a hidden table holds them all.
   */
  import { untrack } from "svelte";
  import { change, curve, type Metric, plain, type Point, scaleFor, words } from "./revenue-chart";
  import RichText from "./RichText.svelte";
  import type { Note } from "./types";
  import { toCss } from "./style";
  import Chip from "./Chip.svelte";
  import Tab from "./Tab.svelte";
  import "./revenue-chart.css";

  let {
    title,
    subtitle,
    points,
    metrics,
    current,
    previous,
    periods,
    period,
    onPeriodChange,
    note,
    height = 360,
    defaultType = "bars",
    labels,
  }: {
    title: string;
    subtitle?: string;
    points: Point[];
    /** at least one */
    metrics: Metric[];
    /** the dates of this period: "5 Oct to 3 Nov" */
    current: string;
    previous?: string;
    /** adds a menu; give the chart new points and metrics when it changes */
    periods?: { id: string; name: string }[];
    period?: string;
    onPeriodChange?: (id: string) => void;
    /** a pin that explains one point */
    note?: Note;
    /** of the plot, in pixels */
    height?: number;
    defaultType?: "bars" | "line";
    labels?: Partial<typeof words>;
  } = $props();

  const t = $derived({ ...words, ...labels });
  const id = $props.id();
  let picked = $state(untrack(() => metrics[0].id));
  let type = $state(untrack(() => defaultType));
  let compare = $state(true);
  let read = $state.raw<{ i: number; keys: boolean } | null>(null);
  let open = $state(false);

  const metric = $derived(metrics.find((m) => m.id === picked) ?? metrics[0]);
  const { values, before } = $derived(metric);
  const format = $derived(metric.format ?? plain);
  const short = $derived(metric.short ?? format);
  const n = $derived(points.length);
  const line = $derived(type === "line");
  const withPrev = $derived(compare && !!before);
  const scale = $derived(scaleFor([...values.slice(0, n), ...(withPrev ? before!.slice(0, n) : [])]));
  const y = (v: number) => ((v - scale.from) / (scale.to - scale.from)) * 100;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const zero = $derived(y(0));
  const at = $derived(read && read.i < n ? read.i : null);
  const pin = $derived(note && note.at < n ? note : undefined);
  const trace = (list: number[]) => curve(points.map((_, i) => [x(i), 100 - y(list[i])]));
  const place = (i: number, v = values[i]) => ({ "--x": `${x(i)}%`, "--v": `${y(v)}%` }) as Record<string, string | number>;
  const say = (diff: number | null) => (diff === null ? "" : t.change(`${Math.abs(diff).toFixed(1)}%`, diff >= 0));
  const name = (p: Point) => p.name ?? p.label;
  const tell = (i: number) =>
    [
      `${name(points[i])}: ${format(values[i])}`,
      before && `${points[i].before ?? previous ?? t.versus}: ${format(before[i])}`,
      say(change(values[i], before?.[i])),
      pin?.at === i && pin.title,
    ]
      .filter(Boolean)
      .join(", ");

  /* labels that fit a wide card, and the few of those that also fit a phone */
  const wide = $derived(Math.ceil(n / 11));
  const few = $derived(wide * Math.ceil(n / wide / 4));

  function onTabKey(e: KeyboardEvent) {
    const tabs = [...(e.currentTarget as HTMLDivElement).querySelectorAll<HTMLElement>('[role="tab"]')],
      i = metrics.indexOf(metric);
    const flip = getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl" ? -1 : 1;
    const to = { ArrowRight: i + flip, ArrowLeft: i - flip, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + tabs.length) % tabs.length;
    picked = metrics[next].id;
    tabs[next].focus();
  }
  function onReadKey(e: KeyboardEvent) {
    if (e.key === "Escape") {
      read = null;
      return;
    }
    const i = { ArrowRight: at === null ? 0 : at + 1, ArrowLeft: at === null ? n - 1 : at - 1, Home: 0, End: n - 1 }[e.key];
    if (i === undefined || !n) return;
    e.preventDefault();
    read = { i: Math.max(0, Math.min(n - 1, i)), keys: true };
  }
  const point = (e: PointerEvent) => {
    const box = (e.currentTarget as Element).getBoundingClientRect(),
      i = Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - box.left) / box.width) * n)));
    if (n && (i !== at || read?.keys)) read = { i, keys: false };
  };
</script>

<section class="uv-rchart" aria-labelledby={`${id}-title`}>
  <div class="uv-rchart-in">
    <div class="uv-rchart-top">
      <div>
        <h2 id={`${id}-title`}>{title}</h2>
        {#if subtitle}<p>{subtitle}</p>{/if}
      </div>
      {#if periods}<select
          aria-label={t.period}
          value={period}
          onchange={(e) => {
            read = null;
            onPeriodChange?.(e.currentTarget.value);
          }}
        >
          {#each periods as p (p.id)}<option value={p.id}>{p.name}</option>{/each}
        </select>{/if}
    </div>
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div class="uv-rchart-tabs" role="tablist" aria-label={t.metric} onkeydown={onTabKey}>
      {#each metrics as m (m.id)}<Tab
          metric={m}
          id={`${id}-${m.id}`}
          on={m === metric}
          panel={`${id}-panel`}
          {say}
          pick={() => (picked = m.id)}
        />{/each}
    </div>
    <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${metric.id}`}>
      <div class="uv-rchart-bar">
        <div>
          <span><i class="uv-rchart-key"></i><bdi>{current}</bdi></span>{#if withPrev && previous}<span>
              <i class="uv-rchart-key" data-dash=""></i><bdi>{previous}</bdi>
            </span>{/if}
        </div>
        <div>
          {#if before}<button type="button" class="uv-rchart-switch" role="switch" aria-checked={compare} onclick={() => (compare = !compare)}>
              <i></i>{t.compare}
            </button>{/if}<span class="uv-rchart-type" role="group" aria-label={t.type}>
            <button type="button" aria-label={t.bars} aria-pressed={!line} onclick={() => (type = "bars")}>
              <svg viewBox="0 0 24 24"><path d="M5 20V11M10 20V5M15 20v-7M20 20V8" /></svg>
            </button><button type="button" aria-label={t.line} aria-pressed={line} onclick={() => (type = "line")}>
              <svg viewBox="0 0 24 24"><path d="m4 16 5-6 4 4 7-8M4 20h16" /></svg>
            </button>
          </span>
        </div>
      </div>
      <div class="uv-rchart-plot" dir="ltr">
        <div class="uv-rchart-y" aria-hidden="true">
          {#each scale.ticks as v (v)}<span>{short(v)}</span>{/each}{#each scale.ticks as v (v)}<i style:--y={`${y(v)}%`}>{short(v)}</i>{/each}
        </div>
        <div class="uv-rchart-area" data-line={line || undefined} style:height={`${height}px`} style:--n={Math.max(1, n)} style:--z={`${zero}%`}>
          {#each scale.ticks as v (v)}<div
              class="uv-rchart-grid"
              data-zero={v === 0 || undefined}
              style:--y={`${y(v)}%`}
            ></div>{/each}{#if at !== null}<div class="uv-rchart-band" style={toCss(place(at))}></div>{/if}{#key current}<div class="uv-rchart-bars">
              {#each points as _, i}{const v = $derived(y(values[i]))}<i
                  data-at={i === at || undefined}
                  data-under={values[i] < 0 || undefined}
                  style={toCss({ ...place(i), "--i": i, "--y": `${Math.min(v, zero)}%`, "--h": `${Math.abs(v - zero)}%` } as Record<
                    string,
                    string | number
                  >)}
                ></i>{/each}
            </div>{/key}{#if n > 1}<svg class="uv-rchart-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={`${trace(values)}L${x(n - 1)} ${100 - zero}L${x(0)} ${100 - zero}Z`} fill="currentColor" stroke="none" opacity=".1" /><path
                d={trace(values)}
              />
            </svg>{/if}{#if n > 1 && before}<svg
              class="uv-rchart-prev"
              data-off={!compare || undefined}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d={trace(before)} />
            </svg>{/if}{#if withPrev && n && (at !== null || n === 1)}<i
              class="uv-rchart-dot"
              style={toCss({ ...place(at ?? 0, before![at ?? 0]), "--c": "var(--_prev)" } as Record<string, string | number>)}
            ></i>{/if}{#if line && n}<i class="uv-rchart-dot" style={toCss(place(at ?? n - 1))}></i>{/if}{#if !n}<div class="uv-rchart-none">
              {t.empty}
            </div>{/if}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
          <div
            class="uv-rchart-read"
            tabindex={n ? 0 : undefined}
            role="group"
            aria-label={`${title}, ${metric.name}, ${current}. ${line ? t.line : t.bars}`}
            aria-describedby={`${id}-help`}
            onpointermove={point}
            onpointerdown={point}
            onpointerleave={(e) => e.pointerType === "mouse" && (read = null)}
            onfocusout={() => (read = null)}
            onkeydown={onReadKey}
          ></div>
          {#if pin}<!-- svelte-ignore a11y_no_static_element_interactions --><div
              class="uv-rchart-note"
              style={toCss(place(pin.at))}
              onpointerenter={(e) => e.pointerType === "mouse" && (open = true)}
              onpointerleave={(e) => {
                if (e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement)) open = false;
              }}
            >
              <button
                type="button"
                class="uv-rchart-pin"
                aria-label={pin.title}
                aria-expanded={open}
                aria-controls={open ? `${id}-note` : undefined}
                aria-describedby={open ? `${id}-note` : undefined}
                onfocusin={() => {
                  read = null;
                  open = true;
                }}
                onfocusout={() => (open = false)}
                onclick={() => (open = true)}
                onkeydown={(e) => e.key === "Escape" && (open = false)}
              >
                <svg viewBox="0 0 24 24"><path d="M4 12.6V4h8.6l7.4 7.4-8.6 8.6zM8.5 8.4v.1" /></svg>
              </button>{#if open}<div class="uv-rchart-card" id={`${id}-note`} data-side={x(pin.at) > 50 ? "before" : "after"}>
                  <strong>{pin.title}</strong>
                  <p><RichText of={pin.body} /></p>
                </div>{/if}
            </div>{/if}{#if at !== null}<div
              class="uv-rchart-tip"
              aria-hidden="true"
              data-side={x(at) > 55 ? "before" : "after"}
              style={toCss(place(at))}
            >
              <strong>{name(points[at])}</strong>
              <div><i class="uv-rchart-key"></i>{metric.name}<b>{format(values[at])}</b></div>
              {#if before}<div>
                  <i class="uv-rchart-key" data-dash=""></i>{points[at].before ?? previous ?? t.versus}<b>{format(before[at])}</b>
                </div>{/if}{#if change(values[at], before?.[at]) !== null}<div>
                  {t.versus}<Chip value={change(values[at], before?.[at])} lowerIsBetter={metric.lowerIsBetter} />
                </div>{/if}
            </div>{/if}
        </div>
        <div class="uv-rchart-x" aria-hidden="true">
          {#each points as p, i}{#if !((n - 1 - i) % wide)}<span
                data-wide={(n - 1 - i) % few ? "" : undefined}
                data-end={(n > 8 && i === n - 1) || undefined}
                data-at={i === at || undefined}
                style={toCss(place(i, 0))}
              >
                {p.label}
              </span>{/if}{/each}
        </div>
      </div>
      <div class="uv-rchart-sr" id={`${id}-help`}>{t.help}</div>
      <div class="uv-rchart-sr" aria-live="polite">
        {#if read?.keys && at !== null}{tell(at)}{/if}
      </div>
      <div class="uv-rchart-sr">
        <table>
          <caption>{`${title}, ${metric.name}`}</caption><thead>
            <tr>
              <td></td><th scope="col">{current}</th>{#if before}<th scope="col">{previous ?? t.versus}</th>{/if}
            </tr>
          </thead><tbody>
            {#each points as p, i}<tr>
                <th scope="row">{name(p)}</th><td>{format(values[i])}</td>{#if before}<td>{format(before[i])}</td>{/if}
              </tr>{/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</section>
