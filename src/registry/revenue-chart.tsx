"use client";

/**
 * Revenue chart. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <RevenueChart title="Sales" points={[{ label: "5 Oct" }, { label: "6 Oct" }]} current="This week" previous="Last week"
 *     metrics={[{ id: "revenue", name: "Revenue", values: [1420, 1505], before: [1310, 1580], format: (v) => `$${v}` }]} />
 *
 * Tabs switch the metric, the buttons turn bars into a line, and the dashed line is the period before. The scale
 * fits any numbers, below zero too. Pointer or arrow keys read each point, and a hidden table holds them all.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const css = `
.uv-rchart, .uv-rchart * { box-sizing: border-box; }
.uv-rchart { --_a: var(--uv-accent, #2e6b5e); --_card: var(--uv-surface, #fbfcfa); --_ink: var(--uv-ink, #17201d); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_card)); --_line: color-mix(in srgb, var(--_ink) 13%, var(--_card)); --_tint: color-mix(in srgb, var(--_ink) 5%, var(--_card)); --_prev: color-mix(in srgb, var(--_ink) 55%, var(--_card)); --_out: cubic-bezier(.2, .8, .2, 1); container-type: inline-size; border: 1px solid var(--_line); border-radius: var(--uv-radius, 14px); background: var(--_card); color: var(--_ink); font-size: 14px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.uv-rchart-in { padding: 22px 24px 16px; }
.uv-rchart :is(h2, p) { margin: 0; }
.uv-rchart h2 { font-size: 16px; font-weight: 650; }
.uv-rchart-top, .uv-rchart-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; }
.uv-rchart-top p { margin-top: 2px; color: var(--_soft); font-size: 13px; }
.uv-rchart button, .uv-rchart select { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-rchart .uv-rchart-top select { height: 34px; padding: 0 10px; border: 1px solid var(--_line); border-radius: 8px; background: var(--_card); font-size: 13px; font-weight: 550; }
.uv-rchart :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-rchart svg { display: block; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-rchart-tabs { display: flex; margin-top: 18px; border-bottom: 1px solid var(--_line); }
.uv-rchart .uv-rchart-tabs button { position: relative; display: grid; gap: 4px; align-content: start; min-width: 0; margin-inline-end: 40px; padding: 8px 0 14px; color: var(--_soft); text-align: start; }
.uv-rchart-tabs button::after { content: ""; position: absolute; inset: auto 0 -1px; height: 2px; border-radius: 2px 2px 0 0; background: var(--_a); opacity: 0; transform: scaleX(.4); transition: opacity .2s, transform .3s var(--_out); }
.uv-rchart .uv-rchart-tabs button[aria-selected="true"] { color: var(--_ink); }
.uv-rchart-tabs button[aria-selected="true"]::after { opacity: 1; transform: none; }
.uv-rchart-tabs button:hover { color: var(--_ink); }
.uv-rchart-tabs b { font-size: 28px; font-weight: 600; letter-spacing: -.02em; line-height: 1.1; white-space: nowrap; }
.uv-rchart-tabs span { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: 13px; font-weight: 550; }
.uv-rchart-chip { padding: 1px 6px; border-radius: 5px; background: var(--_tint); font-size: 12px; font-style: normal; font-weight: 600; white-space: nowrap; }
.uv-rchart-chip[data-good="true"] { background: #e2efe6; color: #1d6640; }
.uv-rchart-chip[data-good="false"] { background: #f6e5de; color: #973a1d; }
.uv-rchart-bar { min-height: 34px; margin: 14px 0 6px; }
.uv-rchart-bar > div { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 18px; color: var(--_soft); font-size: 12.5px; }
.uv-rchart-bar > div > span { display: flex; align-items: center; gap: 8px; }
.uv-rchart-key { flex: none; width: 14px; height: 10px; border-radius: 2px; background: var(--_a); }
.uv-rchart-key[data-dash] { height: 2px; background: repeating-linear-gradient(90deg, var(--_prev) 0 4px, transparent 4px 7px); }
.uv-rchart .uv-rchart-switch { display: flex; align-items: center; gap: 9px; min-height: 32px; color: var(--_ink); font-size: 13px; font-weight: 550; }
.uv-rchart-switch i { width: 28px; height: 16px; padding: 2px; border-radius: 8px; background: var(--_prev); transition: background .2s; }
.uv-rchart-switch i::after { content: ""; display: block; width: 12px; height: 12px; border-radius: 50%; background: #fff; transition: margin .2s var(--_out); }
.uv-rchart-switch[aria-checked="true"] i { background: var(--_a); }
.uv-rchart-switch[aria-checked="true"] i::after { margin-inline-start: 12px; }
.uv-rchart-type { display: flex; padding: 2px; border: 1px solid var(--_line); border-radius: 8px; background: var(--_tint); }
.uv-rchart-type button { display: grid; place-items: center; width: 34px; height: 28px; border-radius: 6px; color: var(--_soft); }
.uv-rchart-type button[aria-pressed="true"] { background: var(--_card); color: var(--_ink); box-shadow: 0 0 0 1px var(--_line), 0 1px 2px #17201d1f; }
.uv-rchart-type svg { width: 16px; }
.uv-rchart-plot { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 12px; margin-top: 38px; color: var(--_soft); font-size: 11.5px; }
.uv-rchart-y { position: relative; }
.uv-rchart-y span { display: block; height: 0; visibility: hidden; }
.uv-rchart-y i { position: absolute; inset-inline-end: 0; bottom: var(--y); font-style: normal; white-space: nowrap; transform: translateY(50%); }
.uv-rchart-area { position: relative; }
.uv-rchart-read { position: absolute; inset: -8px 0 -26px; border-radius: 8px; touch-action: pan-y; }
.uv-rchart-area > * { position: absolute; }
.uv-rchart-grid { inset-inline: 0; bottom: var(--y); height: 1px; margin-bottom: -.5px; background: var(--_tint); }
.uv-rchart-grid[data-zero] { background: color-mix(in srgb, var(--_ink) 24%, var(--_card)); }
.uv-rchart-band { inset-block: -8px 0; left: calc(var(--x) - 50% / var(--n) + 1px); width: calc(100% / var(--n) - 2px); border-radius: 6px; background: var(--_tint); }
[data-line] > .uv-rchart-band { left: var(--x); width: 1px; border-radius: 0; background: var(--_prev); }
.uv-rchart-bars { inset: 0; }
.uv-rchart-bars i { position: absolute; left: var(--x); bottom: var(--y); width: min(62% / var(--n), 28px); height: var(--h); border-radius: 4px 4px 0 0; background: var(--_a); transform: translateX(-50%); transform-origin: 50% 100%; animation: uv-rchart-grow .5s var(--_out) backwards; animation-delay: calc(var(--i) / var(--n) * .2s); transition: bottom .45s var(--_out), height .45s var(--_out), width .45s var(--_out), opacity .2s; }
.uv-rchart-bars i[data-under] { border-radius: 0 0 4px 4px; transform-origin: 50% 0; }
.uv-rchart-bars i[data-at] { background: color-mix(in srgb, var(--_a) 72%, #000); }
[data-line] > .uv-rchart-bars i { bottom: calc(var(--v) - 4px); width: 8px; height: 8px; opacity: 0; transition-delay: 0s, 0s, 0s, .2s; }
@keyframes uv-rchart-grow { from { transform: translateX(-50%) scaleY(0); } }
.uv-rchart .uv-rchart-area > svg { inset: 0; width: 100%; height: 100%; overflow: visible; stroke-width: 2; pointer-events: none; }
.uv-rchart-area path { vector-effect: non-scaling-stroke; transition: d .45s var(--_out); }
.uv-rchart-line { color: var(--_a); opacity: 0; transition: opacity .3s; }
[data-line] > .uv-rchart-line { opacity: 1; }
.uv-rchart-prev { color: var(--_prev); stroke-dasharray: 4 5; clip-path: inset(-10px 0); transition: clip-path .4s var(--_out); }
.uv-rchart-prev[data-off] { clip-path: inset(-10px 100% -10px 0); }
.uv-rchart-dot { left: var(--x); bottom: var(--v); width: 11px; height: 11px; margin: 0 0 -5.5px -5.5px; border: 2px solid var(--_card); border-radius: 50%; background: var(--c, var(--_a)); pointer-events: none; }
.uv-rchart-x { position: relative; grid-column: 2; height: 28px; }
.uv-rchart-x span { position: absolute; top: 9px; left: var(--x); white-space: nowrap; transform: translateX(-50%); }
.uv-rchart-x span[data-end] { left: auto; right: 0; transform: none; }
.uv-rchart-x [data-at] { color: var(--_ink); font-weight: 600; }
.uv-rchart-tip, .uv-rchart-card { z-index: 2; border: 1px solid var(--_line); border-radius: 10px; background: var(--_card); color: var(--_soft); font-size: 13px; box-shadow: 0 10px 28px -12px #17201d47; }
.uv-rchart-tip { top: -8px; width: 204px; padding: 12px 14px; pointer-events: none; }
.uv-rchart-tip[data-side="after"] { left: clamp(0px, var(--x) + 50% / var(--n) + 8px, 100% - 204px); }
.uv-rchart-tip[data-side="before"] { left: clamp(0px, var(--x) - 50% / var(--n) - 212px, 100% - 204px); }
.uv-rchart-tip strong, .uv-rchart-card strong { display: block; color: var(--_ink); font-weight: 650; }
.uv-rchart-tip div { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.uv-rchart-tip div > :last-child { margin-inline-start: auto; }
.uv-rchart-tip b { color: var(--_ink); font-weight: 600; }
.uv-rchart-note { left: var(--x); bottom: calc(max(var(--v), var(--z)) + 7px); z-index: 1; }
.uv-rchart .uv-rchart-pin { display: grid; place-items: center; width: 26px; height: 26px; margin-left: -13px; border: 1px solid var(--_prev); border-radius: 50%; background: var(--_card); color: var(--_a); }
.uv-rchart-pin svg { width: 13px; stroke-width: 2; }
.uv-rchart-card { position: absolute; bottom: 0; width: 230px; padding: 12px 14px; transform: translateY(calc(100% - 26px)); }
.uv-rchart-card::before { content: ""; position: absolute; inset: 0 -12px; z-index: -1; }
.uv-rchart-card[data-side="after"] { left: 22px; }
.uv-rchart-card[data-side="before"] { right: 22px; }
.uv-rchart-card p { margin-top: 6px; }
.uv-rchart-none { inset: 0; display: grid; place-items: center; font-size: 14px; }
.uv-rchart-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (max-width: 560px) {
  .uv-rchart-in { padding: 18px 16px 12px; }
  .uv-rchart .uv-rchart-tabs button { flex: 1; margin-inline-end: 10px; }
  .uv-rchart .uv-rchart-tabs button:last-child { margin-inline-end: 0; }
  .uv-rchart-tabs b { font-size: clamp(15px, 6cqi, 19px); }
  .uv-rchart-x [data-wide] { display: none; }
  .uv-rchart-card { width: 180px; }
}
@media (prefers-reduced-motion: reduce) { .uv-rchart *, .uv-rchart *::after { animation: none !important; transition: none !important; } }
`;

export type Point = { /** under the chart: "5 Oct" */ label: string; /** in the tooltip: "Mon 5 Oct" */ name?: string; /** what it is compared with: "Sat 5 Sep" */ before?: string };
export type Metric = {
  id: string;
  name: string;
  /** one number for each point */
  values: number[];
  /** the same points in the period before */
  before?: number[];
  /** shown big. Default: the sum, which is wrong for averages and rates, so pass those */
  total?: number;
  totalBefore?: number;
  format?: (value: number) => string;
  /** shorter, for the scale: "$2K" */
  short?: (value: number) => string;
  /** true for refunds, costs and the like */
  lowerIsBetter?: boolean;
};
export type Note = { /** index of the point */ at: number; title: string; body: ReactNode };

const words = {
  metric: "Metric", period: "Period", compare: "Compare to previous", type: "Chart type", bars: "Bar chart", line: "Line chart", empty: "Nothing sold in this period", versus: "vs previous",
  change: (percent: string, up: boolean) => `${up ? "up" : "down"} ${percent}`,
  help: "Use the left and right arrow keys to read each point.",
};
const plain = (v: number) => new Intl.NumberFormat("en", Math.abs(v) < 1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 2 }).format(v);
const add = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** four or five round steps that hold every value and zero */
export function scaleFor(values: number[]) {
  const low = Math.min(0, ...values), high = Math.max(0, ...values);
  if (low === high) return { from: 0, to: 1, ticks: [0] };
  const raw = (high - low) / 4, size = 10 ** Math.floor(Math.log10(raw));
  let step = [1, 2, 2.5, 5, 10].find((m) => m * size >= raw * 0.999)! * size;
  if (values.every(Number.isInteger)) step = Math.max(1, Math.ceil(step)); /* no half orders */
  const first = Math.floor((low * 1.04) / step), last = Math.ceil((high * 1.04) / step);
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
  return { from: ticks[0], to: ticks[ticks.length - 1], ticks };
}

/* a smooth line that never goes past a value (monotone cubic), in a box of 100 by 100 */
function curve(p: [number, number][]) {
  const slope = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0]));
  const lean = p.map((_, i) => { const a = slope[i - 1], b = slope[i]; return a === undefined || b === undefined ? (a ?? b ?? 0) : a * b <= 0 ? 0 : (2 * a * b) / (a + b); });
  return p.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [x0, y0] = p[i - 1], h = (x - x0) / 3;
    return `C${[x0 + h, y0 + lean[i - 1] * h, x - h, y - lean[i] * h, x, y].map((n) => n.toFixed(2)).join(" ")}`;
  }).join("");
}

/* runs from the number on screen to the new one; the first one is there at once, on the server too */
function useCount(to: number) {
  const [shown, setShown] = useState(to);
  const last = useRef(to);
  useEffect(() => {
    const from = last.current, still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
    if (from === to) return;
    let frame = requestAnimationFrame(function step(now) {
      const k = still ? 1 : Math.min(1, Math.max(0, now - t0) / 600), v = from + (to - from) * (1 - (1 - k) ** 3);
      last.current = k === 1 ? to : Number.isInteger(to) ? Math.round(v) : v;
      setShown(last.current);
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [to]);
  return shown;
}

/* no percentage exists when the period before was zero */
const change = (now: number, before?: number) => (before ? ((now - before) / Math.abs(before)) * 100 : null);

function Chip({ value, lowerIsBetter }: { value: number | null; lowerIsBetter?: boolean }) {
  if (value === null) return null;
  const flat = Math.abs(value) < 0.05;
  return <em className="uv-rchart-chip" data-good={flat ? undefined : value > 0 !== !!lowerIsBetter}>{flat ? "" : value > 0 ? "↑ " : "↓ "}{Math.abs(value).toFixed(1)}%</em>;
}

type TabProps = { metric: Metric; id: string; on: boolean; panel: string; say: (value: number | null) => string; pick: () => void };
function Tab({ metric: m, id, on, panel, say, pick }: TabProps) {
  const total = m.total ?? add(m.values), diff = change(total, m.totalBefore ?? (m.before && add(m.before)));
  const shown = useCount(total), format = m.format ?? plain;
  return (
    <button type="button" role="tab" id={id} aria-selected={on} aria-controls={panel} tabIndex={on ? 0 : -1} aria-label={[`${m.name} ${format(total)}`, say(diff)].filter(Boolean).join(", ")} onClick={pick}>
      <b>{format(shown)}</b>
      <span>{m.name} <Chip value={diff} lowerIsBetter={m.lowerIsBetter} /></span>
    </button>
  );
}

export function RevenueChart({
  title, subtitle, points, metrics, current, previous, periods, period, onPeriodChange, note, height = 360, defaultType = "bars", labels,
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
}) {
  const t = { ...words, ...labels }, id = useId();
  const [picked, setPicked] = useState(metrics[0].id);
  const [type, setType] = useState(defaultType);
  const [compare, setCompare] = useState(true);
  const [read, setRead] = useState<{ i: number; keys: boolean } | null>(null);
  const [open, setOpen] = useState(false);

  const metric = metrics.find((m) => m.id === picked) ?? metrics[0], { values, before } = metric;
  const format = metric.format ?? plain, short = metric.short ?? format;
  const n = points.length, line = type === "line", withPrev = compare && !!before;
  const scale = scaleFor([...values.slice(0, n), ...(withPrev ? before.slice(0, n) : [])]);
  const y = (v: number) => ((v - scale.from) / (scale.to - scale.from)) * 100, x = (i: number) => ((i + 0.5) / n) * 100;
  const zero = y(0), at = read && read.i < n ? read.i : null, pin = note && note.at < n ? note : undefined;
  const trace = (list: number[]) => curve(points.map((_, i) => [x(i), 100 - y(list[i])]));
  const place = (i: number, v = values[i]) => ({ "--x": `${x(i)}%`, "--v": `${y(v)}%` }) as CSSProperties;
  const say = (diff: number | null) => (diff === null ? "" : t.change(`${Math.abs(diff).toFixed(1)}%`, diff >= 0));
  const name = (p: Point) => p.name ?? p.label;
  const tell = (i: number) => [`${name(points[i])}: ${format(values[i])}`, before && `${points[i].before ?? previous ?? t.versus}: ${format(before[i])}`, say(change(values[i], before?.[i])), pin?.at === i && pin.title].filter(Boolean).join(", ");

  /* labels that fit a wide card, and the few of those that also fit a phone */
  const wide = Math.ceil(n / 11), few = wide * Math.ceil(n / wide / 4);

  function onTabKey(e: KeyboardEvent<HTMLDivElement>) {
    const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')], i = metrics.indexOf(metric);
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const to = { ArrowRight: i + flip, ArrowLeft: i - flip, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + tabs.length) % tabs.length;
    setPicked(metrics[next].id);
    tabs[next].focus();
  }
  function onReadKey(e: KeyboardEvent) {
    if (e.key === "Escape") return setRead(null);
    const i = { ArrowRight: at === null ? 0 : at + 1, ArrowLeft: at === null ? n - 1 : at - 1, Home: 0, End: n - 1 }[e.key];
    if (i === undefined || !n) return;
    e.preventDefault();
    setRead({ i: Math.max(0, Math.min(n - 1, i)), keys: true });
  }
  const point = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - box.left) / box.width) * n)));
    if (n && (i !== at || read?.keys)) setRead({ i, keys: false });
  };

  return (
    <section className="uv-rchart" aria-labelledby={`${id}-title`}>
      <style href="uv-revenue-chart" precedence="medium">{css}</style>
      <div className="uv-rchart-in">
        <div className="uv-rchart-top">
          <div><h2 id={`${id}-title`}>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div>
          {periods ? <select aria-label={t.period} value={period} onChange={(e) => { setRead(null); onPeriodChange?.(e.target.value); }}>{periods.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select> : null}
        </div>
        <div className="uv-rchart-tabs" role="tablist" aria-label={t.metric} onKeyDown={onTabKey}>
          {metrics.map((m) => <Tab key={m.id} metric={m} id={`${id}-${m.id}`} on={m === metric} panel={`${id}-panel`} say={say} pick={() => setPicked(m.id)} />)}
        </div>
        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${metric.id}`}>
          <div className="uv-rchart-bar">
            <div><span><i className="uv-rchart-key" /><bdi>{current}</bdi></span>{withPrev && previous ? <span><i className="uv-rchart-key" data-dash="" /><bdi>{previous}</bdi></span> : null}</div>
            <div>
              {before ? <button type="button" className="uv-rchart-switch" role="switch" aria-checked={compare} onClick={() => setCompare(!compare)}><i />{t.compare}</button> : null}
              <span className="uv-rchart-type" role="group" aria-label={t.type}>
                <button type="button" aria-label={t.bars} aria-pressed={!line} onClick={() => setType("bars")}><svg viewBox="0 0 24 24"><path d="M5 20V11M10 20V5M15 20v-7M20 20V8" /></svg></button>
                <button type="button" aria-label={t.line} aria-pressed={line} onClick={() => setType("line")}><svg viewBox="0 0 24 24"><path d="m4 16 5-6 4 4 7-8M4 20h16" /></svg></button>
              </span>
            </div>
          </div>
          {/* time runs left to right in every language here, so the arrow keys do too */}
          <div className="uv-rchart-plot" dir="ltr">
            <div className="uv-rchart-y" aria-hidden="true">{scale.ticks.map((v) => <span key={v}>{short(v)}</span>)}{scale.ticks.map((v) => <i key={v} style={{ "--y": `${y(v)}%` } as CSSProperties}>{short(v)}</i>)}</div>
            <div className="uv-rchart-area" data-line={line || undefined} style={{ height, "--n": Math.max(1, n), "--z": `${zero}%` } as CSSProperties}>
              {scale.ticks.map((v) => <div key={v} className="uv-rchart-grid" data-zero={v === 0 || undefined} style={{ "--y": `${y(v)}%` } as CSSProperties} />)}
              {at !== null ? <div className="uv-rchart-band" style={place(at)} /> : null}
              {/* a new period grows in; a new metric morphs */}
              <div className="uv-rchart-bars" key={current}>
                {points.map((_, i) => {
                  const v = y(values[i]);
                  return <i key={i} data-at={i === at || undefined} data-under={values[i] < 0 || undefined} style={{ ...place(i), "--i": i, "--y": `${Math.min(v, zero)}%`, "--h": `${Math.abs(v - zero)}%` } as CSSProperties} />;
                })}
              </div>
              {n > 1 ? (
                <svg className="uv-rchart-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={`${trace(values)}L${x(n - 1)} ${100 - zero}L${x(0)} ${100 - zero}Z`} fill="currentColor" stroke="none" opacity=".1" /><path d={trace(values)} />
                </svg>
              ) : null}
              {n > 1 && before ? <svg className="uv-rchart-prev" data-off={!compare || undefined} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={trace(before)} /></svg> : null}
              {withPrev && n && (at !== null || n === 1) ? <i className="uv-rchart-dot" style={{ ...place(at ?? 0, before[at ?? 0]), "--c": "var(--_prev)" } as CSSProperties} /> : null}
              {line && n ? <i className="uv-rchart-dot" style={place(at ?? n - 1)} /> : null}
              {n ? null : <div className="uv-rchart-none">{t.empty}</div>}
              <div
                className="uv-rchart-read" tabIndex={n ? 0 : undefined} role="group" aria-label={`${title}, ${metric.name}, ${current}. ${line ? t.line : t.bars}`} aria-describedby={`${id}-help`}
                onPointerMove={point} onPointerDown={point} onPointerLeave={(e) => e.pointerType === "mouse" && setRead(null)} onBlur={() => setRead(null)} onKeyDown={onReadKey}
              />
              {pin ? (
                <div className="uv-rchart-note" style={place(pin.at)} onPointerEnter={() => setOpen(true)} onPointerLeave={(e) => { if (e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement)) setOpen(false); }}>
                  <button
                    type="button" className="uv-rchart-pin" aria-label={pin.title} aria-expanded={open} aria-controls={open ? `${id}-note` : undefined} aria-describedby={open ? `${id}-note` : undefined}
                    onFocus={() => { setRead(null); setOpen(true); }} onBlur={() => setOpen(false)} onClick={() => setOpen(true)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
                  >
                    <svg viewBox="0 0 24 24"><path d="M4 12.6V4h8.6l7.4 7.4-8.6 8.6zM8.5 8.4v.1" /></svg>
                  </button>
                  {open ? <div className="uv-rchart-card" id={`${id}-note`} data-side={x(pin.at) > 50 ? "before" : "after"}><strong>{pin.title}</strong><p>{pin.body}</p></div> : null}
                </div>
              ) : null}
              {at !== null ? (
                <div className="uv-rchart-tip" aria-hidden="true" data-side={x(at) > 55 ? "before" : "after"} style={place(at)}>
                  <strong>{name(points[at])}</strong>
                  <div><i className="uv-rchart-key" />{metric.name}<b>{format(values[at])}</b></div>
                  {before ? <div><i className="uv-rchart-key" data-dash="" />{points[at].before ?? previous ?? t.versus}<b>{format(before[at])}</b></div> : null}
                  {change(values[at], before?.[at]) === null ? null : <div>{t.versus}<Chip value={change(values[at], before?.[at])} lowerIsBetter={metric.lowerIsBetter} /></div>}
                </div>
              ) : null}
            </div>
            <div className="uv-rchart-x" aria-hidden="true">
              {points.map((p, i) => ((n - 1 - i) % wide ? null : <span key={i} data-wide={(n - 1 - i) % few ? "" : undefined} data-end={(n > 8 && i === n - 1) || undefined} data-at={i === at || undefined} style={place(i, 0)}>{p.label}</span>))}
            </div>
          </div>
          <div className="uv-rchart-sr" id={`${id}-help`}>{t.help}</div>
          <div className="uv-rchart-sr" aria-live="polite">{read?.keys && at !== null ? tell(at) : ""}</div>
          <div className="uv-rchart-sr">
            <table>
              <caption>{`${title}, ${metric.name}`}</caption>
              <thead><tr><td /><th scope="col">{current}</th>{before ? <th scope="col">{previous ?? t.versus}</th> : null}</tr></thead>
              <tbody>{points.map((p, i) => <tr key={i}><th scope="row">{name(p)}</th><td>{format(values[i])}</td>{before ? <td>{format(before[i])}</td> : null}</tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---- made-up sales of a made-up shop ---- */

const text = (utc: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(utc);
const day = (n: number) => text(Date.UTC(2026, 9, 5 + n), { day: "numeric", month: "short" }), weekday = (n: number) => `${text(Date.UTC(2026, 9, 5 + n), { weekday: "short" })} ${day(n)}`;
const month = (n: number, o: Intl.DateTimeFormatOptions) => text(Date.UTC(2025, 10 + n, 1), { month: "short", ...o });
const dollars = (digits = 0) => (v: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
const brief = (v: number) => (Math.abs(v) >= 1000 ? `${v / 1000}K` : String(v));
const wave = (count: number, base: number, seed: number) => Array.from({ length: count }, (_, i) => Math.round(base * [0.9, 0.95, 1.1, 1.05, 1.35, 1.45, 1][(i + seed) % 7] * (0.92 + ((i * 7919 + seed * 31) % 17) / 100)));

function sample(count: number, base: number, sale: number[]): Metric[] {
  const orders = wave(count, base, 0).map((v, i) => Math.round(v * (sale[i - 18] ?? 1))), old = wave(count, base * 0.88, 3);
  const money = orders.map((v, i) => Math.round(v * (sale[i - 18] ? 33 : 40 + (i % 3)))), oldMoney = old.map((v, i) => v * (41 + (i % 2)));
  return [
    { id: "revenue", name: "Revenue", values: money, before: oldMoney, format: dollars(), short: (v) => `$${brief(v)}` },
    { id: "orders", name: "Orders", values: orders, before: old, short: brief },
    { id: "average", name: "Avg. order", values: money.map((v, i) => v / orders[i]), before: oldMoney.map((v, i) => v / old[i]), total: add(money) / add(orders), totalBefore: add(oldMoney) / add(old), format: dollars(2), short: (v) => `$${v}` },
  ];
}
const data = {
  days: {
    current: "5 Oct to 3 Nov", previous: "5 Sep to 4 Oct", metrics: sample(30, 42, [2.1, 2.9, 1.9]),
    points: Array.from({ length: 30 }, (_, i): Point => ({ label: day(i), name: weekday(i), before: weekday(i - 30) })),
    note: { at: 19, title: "Autumn sale, 23 to 25 Oct", body: "25% off beans and gift boxes. More orders than usual, but smaller ones." },
  },
  months: {
    current: "Nov 2025 to Oct 2026", previous: "Nov 2024 to Oct 2025", metrics: sample(12, 1250, []), note: undefined,
    points: Array.from({ length: 12 }, (_, i): Point => ({ label: month(i, {}), name: month(i, { year: "numeric" }), before: month(i - 12, { year: "numeric" }) })),
  },
};

export default function RevenueChartExample() {
  const [period, setPeriod] = useState<string>("days");
  return (
    <div style={{ padding: 14, borderRadius: 16, background: "#edf0ec", fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <RevenueChart title="Sales" subtitle="Harrow Lane Coffee, all channels" {...data[period as keyof typeof data]} periods={[{ id: "days", name: "Last 30 days" }, { id: "months", name: "Last 12 months" }]} period={period} onPeriodChange={setPeriod} />
    </div>
  );
}
