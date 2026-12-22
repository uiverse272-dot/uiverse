"use client";

/**
 * Chart set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   const series = [{ name: "Web shop", color: "#2f6fed", values: [42, 48, 45] }];
 *   <LineChart label="Orders per week" labels={["4 Jan", "11 Jan", "18 Jan"]} series={series} />
 *
 * Line, stacked bars, donut and ranked list, drawn in plain SVG. Set `hidden` on a series and every
 * chart that shares it redraws. The line reads out with the arrow keys and carries a data table.
 */
import { useState } from "react";

const css = `
.uv-chart, .uv-chart * { box-sizing: border-box; }
.uv-chart { --_soft: #62625e; --_line: #e4e4df; position: relative; min-width: 0; font-size: 13px; line-height: 1.35; }
.uv-chart > svg { display: block; width: 100%; height: auto; overflow: visible; touch-action: pan-y; }
.uv-chart > svg:focus-visible { outline: 2px solid var(--uv-accent, #2f6fed); outline-offset: 4px; border-radius: 4px; }
.uv-chart text { font-size: 11px; fill: var(--_soft); }
.uv-chart-seg { transition: transform .35s cubic-bezier(.3, .8, .3, 1), opacity .15s; }
.uv-chart-seg:hover { opacity: .75; }
.uv-chart-tip { position: absolute; top: 4px; z-index: 2; min-width: 124px; padding: 8px 10px; border-radius: 6px; background: #191919; color: #fff; pointer-events: none; }
.uv-chart-tip b { display: block; margin-bottom: 3px; }
.uv-chart-tip div { display: flex; align-items: center; gap: 6px; }
.uv-chart-tip i { width: 8px; height: 8px; border-radius: 2px; }
.uv-chart-tip span { margin-inline-start: auto; font-variant-numeric: tabular-nums; }
.uv-chart table { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.uv-chart-donut { display: grid; place-items: center; }
.uv-chart-donut > svg { grid-area: 1 / 1; width: 148px; }
.uv-chart-donut circle { transition: stroke-dasharray .4s, stroke-dashoffset .4s; }
.uv-chart-donut div { grid-area: 1 / 1; text-align: center; }
.uv-chart-donut b { display: block; font-size: 22px; letter-spacing: -.02em; }
.uv-chart-rank { margin: 0; padding: 0; list-style: none; }
.uv-chart-rank li { display: grid; grid-template-columns: 82px 1fr 36px; gap: 8px; align-items: center; height: 26px; }
.uv-chart-rank i { height: 12px; border-start-end-radius: 4px; border-end-end-radius: 4px; background: var(--uv-accent, #2f6fed); transition: width .4s cubic-bezier(.3, .8, .3, 1); }
.uv-chart-rank span:last-child { text-align: end; font-variant-numeric: tabular-nums; }
.uv-chart-keys { display: flex; flex-wrap: wrap; gap: 4px; }
.uv-chart-keys button { display: flex; align-items: center; gap: 7px; height: 32px; margin: 0; padding: 0 10px; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-chart-keys button:hover { background: #e6e6e0; }
.uv-chart-keys button:focus-visible { outline: 2px solid var(--uv-accent, #2f6fed); }
.uv-chart-keys i { width: 11px; height: 11px; border: 2px solid var(--c); border-radius: 3px; background: var(--c); }
.uv-chart-keys [aria-pressed="false"] { color: var(--_soft); text-decoration: line-through; }
.uv-chart-keys [aria-pressed="false"] i { background: none; }
@media (prefers-reduced-motion: reduce) { .uv-chart * { transition: none !important; } }
`;
const Style = () => <style href="uv-chart-kit" precedence="medium">{css}</style>;

export type Series = { name: string; color: string; values: number[]; hidden?: boolean };
const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);

/** the next round number at or above `v`: 96 → 100, 720 → 800 */
export function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 4, 5, 6, 8, 10].find((m) => m * p >= v)! * p;
}

export function ChartLegend({ series, onToggle, label = "Show series" }: { series: Series[]; onToggle: (name: string) => void; label?: string }) {
  return (
    <div className="uv-chart uv-chart-keys" role="group" aria-label={label}>
      <Style />
      {series.map((s) => <button key={s.name} type="button" aria-pressed={!s.hidden} style={{ "--c": s.color } as React.CSSProperties} onClick={() => onToggle(s.name)}><i />{s.name}</button>)}
    </div>
  );
}

const W = 430, H = 176, L = 34, R = 426, T = 12, B = 150;

export function LineChart({ labels, series, label }: { labels: string[]; series: Series[]; label: string }) {
  const [at, setAt] = useState<number | null>(null);
  const live = series.filter((s) => !s.hidden);
  const last = labels.length - 1;
  const peak = niceMax(Math.max(0, ...live.flatMap((s) => s.values)));
  const x = (i: number) => L + (i * (R - L)) / Math.max(1, last);
  const y = (v: number) => B - (v / peak) * (B - T);
  const dot = at ?? last;
  /* about four labels fit; the last one always shows */
  const every = Math.ceil(labels.length / 3.5);
  const ticks = labels.map((_, i) => i).filter((i) => i === last || (i % every === 0 && last - i >= every * 0.7));
  return (
    <div className="uv-chart" dir="ltr">
      <Style />
      <svg
        viewBox={`0 0 ${W} ${H}`} tabIndex={0} role="img" aria-label={`${label}. Use the arrow keys to read each point.`}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(last, Math.round((((e.clientX - b.left) / b.width) * W - L) / ((R - L) / Math.max(1, last)))))); }}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return; e.preventDefault(); setAt(Math.max(0, Math.min(last, (at ?? (d > 0 ? -1 : last + 1)) + d))); }}
      >
        {[0, 0.5, 1].map((t) => <g key={t}><path d={`M${L} ${y(peak * t)}H${R}`} stroke="var(--_line)" /><text x={L - 8} y={y(peak * t) + 4} textAnchor="end">{(peak * t).toLocaleString("en")}</text></g>)}
        {ticks.map((i) => <text key={i} x={x(i)} y={H - 6} textAnchor={i === last ? "end" : i ? "middle" : "start"}>{labels[i]}</text>)}
        {at !== null && live.length ? <path d={`M${x(at)} ${T - 4}V${B}`} stroke="#191919" strokeDasharray="3 3" /> : null}
        {live.map((s) => (
          <g key={s.name}>
            <path d={`M${s.values.map((v, i) => `${x(i)} ${y(v)}`).join("L")}`} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={x(dot)} cy={y(s.values[dot])} r="4.5" fill={s.color} stroke="#fff" strokeWidth="2" />
          </g>
        ))}
      </svg>
      {at !== null && live.length ? (
        <div className="uv-chart-tip" role="status" style={x(at) > W * 0.6 ? { right: `calc(${100 - (x(at) / W) * 100}% + 12px)` } : { left: `calc(${(x(at) / W) * 100}% + 12px)` }}>
          <b>{labels[at]}</b>
          {live.map((s) => <div key={s.name}><i style={{ background: s.color }} />{s.name}<span>{s.values[at]}</span></div>)}
        </div>
      ) : null}
      <table>
        <caption>{label}</caption>
        <thead><tr><td />{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
        <tbody>{labels.map((l, i) => <tr key={l}><th scope="row">{l}</th>{series.map((s) => <td key={s.name}>{s.values[i]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export function StackedBars({ labels, series, label }: { labels: string[]; series: Series[]; label: string }) {
  const high = Math.max(1, ...labels.map((_, i) => sum(series.map((s) => s.values[i])))); /* hidden ones count, so the scale holds still */
  const slot = 398 / labels.length, w = Math.min(68, slot * 0.6), base = 126;
  return (
    <div className="uv-chart" dir="ltr">
      <Style />
      <svg viewBox="0 0 430 150" role="img" aria-label={`${label}. ${labels.map((l, i) => `${l}: ${sum(series.map((s) => (s.hidden ? 0 : s.values[i])))}`).join(", ")}`}>
        {labels.map((l, i) => {
          const cx = 16 + slot * (i + 0.5);
          const heights = series.map((s) => (s.hidden ? 0 : (s.values[i] / high) * 106));
          const total = sum(heights);
          return (
            <g key={l}>
              {series.map((s, k) => {
                const below = sum(heights.slice(0, k + 1));
                return <rect key={s.name} className="uv-chart-seg" x={cx - w / 2} width={w} height="1" fill={s.color} style={{ transform: `translateY(${base - below}px) scaleY(${Math.max(0, heights[k] - 2)})` }}><title>{`${s.name}: ${s.values[i]}`}</title></rect>;
              })}
              <text className="uv-chart-seg" x={cx} textAnchor="middle" style={{ fill: "currentColor", fontWeight: 600, transform: `translateY(${base - total - 7}px)` }}>{sum(series.map((s) => (s.hidden ? 0 : s.values[i]))).toLocaleString("en")}</text>
              <text x={cx} y="144" textAnchor="middle">{l}</text>
            </g>
          );
        })}
        <path d="M16 126.5h398" stroke="var(--_line)" />
      </svg>
    </div>
  );
}

export function Donut({ series, unit, label }: { series: Series[]; unit: string; label: string }) {
  const parts = series.map((s) => (s.hidden ? 0 : sum(s.values)));
  const all = sum(parts), ring = 2 * Math.PI * 48;
  const gap = parts.filter(Boolean).length > 1 ? 3 : 0;
  return (
    <div className="uv-chart uv-chart-donut" dir="ltr">
      <Style />
      <svg viewBox="0 0 120 120" role="img" aria-label={`${label}. ${series.map((s, i) => `${s.name}: ${Math.round((parts[i] / (all || 1)) * 100)}%`).join(", ")}`}>
        {series.map((s, i) => (
          <circle key={s.name} cx="60" cy="60" r="48" fill="none" stroke={s.color} strokeWidth="15" transform="rotate(-90 60 60)" strokeDasharray={`${Math.max(0, (parts[i] / (all || 1)) * ring - gap)} ${ring}`} strokeDashoffset={-(sum(parts.slice(0, i)) / (all || 1)) * ring} />
        ))}
      </svg>
      <div><b>{all.toLocaleString("en")}</b>{unit}</div>
    </div>
  );
}

export function RankList({ items, max }: { items: { name: string; value: number }[]; /** the value of a full bar */ max?: number }) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="uv-chart uv-chart-rank">
      <Style />
      {items.map((i) => <li key={i.name}><span>{i.name}</span><i style={{ width: `${(i.value / top) * 100}%` }} /><span>{i.value}</span></li>)}
    </ul>
  );
}

const channels: Series[] = [
  { name: "Web shop", color: "#2f6fed", values: [42, 48, 45, 57, 61, 58, 69, 74, 71, 83, 88, 96] },
  { name: "Markets", color: "#e0752d", values: [30, 26, 38, 34, 29, 44, 40, 37, 52, 46, 41, 49] },
  { name: "Wholesale", color: "#1f9d78", values: [18, 18, 22, 21, 25, 24, 24, 30, 29, 33, 32, 36] },
];
const weeks = ["4 Jan", "11 Jan", "18 Jan", "25 Jan", "1 Feb", "8 Feb", "15 Feb", "22 Feb", "1 Mar", "8 Mar", "15 Mar", "22 Mar"];
const best: [string, number[]][] = [["Rust mug", [94, 61, 40]], ["Ash bowl", [120, 38, 22]], ["Tall vase", [57, 44, 30]], ["Salt pinch", [38, 52, 11]], ["Side plate", [41, 12, 34]]];

export default function ChartKitExample() {
  const [off, setOff] = useState<string[]>([]);
  const series = channels.map((c) => ({ ...c, hidden: off.includes(c.name) }));
  const months = series.map((c) => ({ ...c, values: [0, 4, 8].map((i) => sum(c.values.slice(i, i + 4))) }));
  const card = { minWidth: 0, padding: "14px 16px", border: "1px solid #e4e4df", borderRadius: 8, background: "#fff" };
  const h = { margin: "0 0 10px", fontSize: 13, fontWeight: 600 };
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 800, padding: 18, borderRadius: 12, background: "#f3f3f0", color: "#191919", font: '13px/1.35 "Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Kiln &amp; Co. orders</h2>
        <ChartLegend label="Show channels" series={series} onToggle={(n) => setOff(off.includes(n) ? off.filter((o) => o !== n) : [...off, n])} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(270px, 100%), 1fr))", gap: 12 }}>
        <section style={card}><h3 style={h}>Orders per week</h3><LineChart label="Orders per week" labels={weeks} series={series} /></section>
        <section style={card}><h3 style={h}>Where they come from</h3><Donut label="Orders by channel" unit="orders" series={series} /></section>
        <section style={card}><h3 style={h}>Orders by month</h3><StackedBars label="Orders by month" labels={["January", "February", "March"]} series={months} /></section>
        <section style={card}><h3 style={h}>Best sellers</h3><RankList max={195} items={best.map(([name, by]) => ({ name, value: sum(by.filter((_, i) => !series[i].hidden)) }))} /></section>
      </div>
    </div>
  );
}
