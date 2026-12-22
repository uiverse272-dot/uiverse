"use client";

/**
 * Number tiles. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <KpiTile label="Takings" value={1586} prefix="£" change={18} versus="on a usual Wednesday">
 *     <TrendPic values={[7, 14, 19, 15, 22]} />
 *   </KpiTile>
 *
 * The digits roll when `value` changes. Pass `why` and the tile opens to explain itself. Use
 * `lowerIsBetter` where a rise is bad news.
 */
import { useState, type ReactNode } from "react";

const css = `
.uv-kpi, .uv-kpi * { box-sizing: border-box; }
.uv-kpi { --_hot: var(--uv-accent, #ffb938); --_soft: #b0a592; --_off: #3a332a; position: relative; display: flex; flex-direction: column; width: 100%; min-height: 216px; margin: 0; padding: 14px 16px; border: 0; border-radius: 12px; overflow: hidden; background: var(--uv-surface, #221d17); color: var(--uv-ink, #f8f0e2); font: inherit; text-align: start; transition: background .15s; }
button.uv-kpi { cursor: pointer; }
button.uv-kpi:hover { background: color-mix(in srgb, var(--uv-surface, #221d17) 94%, #fff); }
.uv-kpi:focus-visible { outline: 2px solid var(--_hot); outline-offset: 2px; }
.uv-kpi-label { color: var(--_soft); }
.uv-kpi-num { display: flex; direction: ltr; justify-content: flex-start; margin-top: 2px; font-size: 38px; line-height: 1.1; letter-spacing: -.02em; font-variant-numeric: tabular-nums lining-nums; }
.uv-kpi:dir(rtl) .uv-kpi-num { justify-content: flex-end; }
.uv-kpi-num small { align-self: end; margin: 0 0 5px 3px; font-size: 18px; color: var(--_soft); white-space: nowrap; }
.uv-kpi-dig { height: 1.1em; overflow: hidden; }
.uv-kpi-dig i { display: block; font-style: normal; transition: transform .7s cubic-bezier(.2, .9, .2, 1); }
.uv-kpi-dig b { display: block; height: 1.1em; font-weight: 500; }
.uv-kpi-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-kpi-diff { min-height: 18px; font-size: 13px; color: var(--_soft); }
.uv-kpi-diff b { font-weight: 600; color: #9fd356; }
.uv-kpi-diff b[data-bad] { color: #ff9270; }
.uv-kpi-pic { display: block; margin-top: auto; padding-top: 10px; }
.uv-kpi-pic svg { display: block; width: 100%; height: 78px; overflow: visible; }
.uv-kpi-pic svg * { transition: all .5s cubic-bezier(.2, .8, .2, 1); }
.uv-kpi-why { position: absolute; inset: 0; padding: 14px 16px; background: var(--_hot); color: #221d17; transform: translateY(101%); visibility: hidden; transition: transform .35s cubic-bezier(.2, .8, .2, 1), visibility 0s .35s; }
[aria-expanded="true"] > .uv-kpi-why { transform: none; visibility: visible; transition-delay: 0s; }
.uv-kpi-why > strong { display: block; margin-bottom: 10px; font-size: 17px; line-height: 1.2; font-weight: 600; }
.uv-kpi-why > span { display: flex; justify-content: space-between; gap: 8px; padding: 6px 0; border-top: 1px solid #221d1740; }
@media (prefers-reduced-motion: reduce) { .uv-kpi, .uv-kpi * { transition: none !important; } }
`;

/** Digits on wheels. Counted from the right, so 999 → 1,000 grows a digit instead of reshuffling. */
export function RollingNumber({ value, prefix = "", unit = "" }: { value: number; prefix?: string; unit?: string }) {
  const text = value.toLocaleString("en");
  return (
    <span className="uv-kpi-num">
      <span className="uv-kpi-sr">{prefix}{text}{unit}</span>
      {prefix ? <span aria-hidden="true">{prefix}</span> : null}
      {[...text].map((c, i) => {
        const key = text.length - i;
        return /\d/.test(c) ? (
          <span key={key} className="uv-kpi-dig" aria-hidden="true"><i style={{ transform: `translateY(${-c * 10}%)` }}>{[..."0123456789"].map((d) => <b key={d}>{d}</b>)}</i></span>
        ) : <span key={key} aria-hidden="true">{c}</span>;
      })}
      {unit ? <small aria-hidden="true">{unit}</small> : null}
    </span>
  );
}

export function KpiTile({
  label, value, prefix, unit, change, versus, lowerIsBetter = false, why, children,
}: {
  label: string;
  value: number;
  prefix?: string;
  unit?: string;
  /** percent, up or down */
  change?: number;
  /** what the change is measured against, or a note when there is no change to show */
  versus?: string;
  lowerIsBetter?: boolean;
  /** the back of the tile: a sentence, and a few rows behind the number */
  why?: { text: string; rows?: [string, string][] };
  /** the picture */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const inside = (
    <>
      <style href="uv-kpi-tiles" precedence="medium">{css}</style>
      <span className="uv-kpi-label">{label}</span>
      <RollingNumber value={value} prefix={prefix} unit={unit} />
      <span className="uv-kpi-diff">
        {change === undefined ? null : <b data-bad={change > 0 === lowerIsBetter || undefined}><span aria-hidden="true">{change > 0 ? "▲" : "▼"}</span> <span className="uv-kpi-sr">{change > 0 ? "up" : "down"}</span>{Math.abs(change)}%</b>} {versus}
      </span>
      <span className="uv-kpi-pic" aria-hidden="true">{children}</span>
      {why ? <span className="uv-kpi-why"><strong>{why.text}</strong>{why.rows?.map(([a, b]) => <span key={a}>{a}<b>{b}</b></span>)}</span> : null}
    </>
  );
  if (!why) return <div className="uv-kpi">{inside}</div>;
  return <button type="button" className="uv-kpi" aria-expanded={open} onClick={() => setOpen(!open)} onBlur={() => setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>{inside}</button>;
}

const Pic = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 180 78" preserveAspectRatio="xMinYMid meet">{children}</svg>;

export function TrendPic({ values }: { values: number[] }) {
  const top = Math.max(1, ...values);
  const at = (v: number, i: number) => `${(i * 180) / (values.length - 1)} ${72 - (v / top) * 62}`;
  const line = values.map(at).join("L");
  return <Pic><path d={`M${line}L180 78L0 78Z`} fill="var(--_hot)" opacity=".14" /><path d={`M${line}`} fill="none" stroke="var(--_hot)" strokeWidth="2.5" strokeLinejoin="round" /><circle cx="180" cy={72 - (values[values.length - 1] / top) * 62} r="4" fill="var(--_hot)" /></Pic>;
}
/** `share` from 0 to 1, as 24 pills */
export function GoalPic({ share }: { share: number }) {
  return <Pic>{Array.from({ length: 24 }, (_, i) => <rect key={i} x={(i % 12) * 15} y={i > 11 ? 48 : 18} width="11" height="22" rx="5.5" fill={i < Math.round(share * 24) ? "var(--_hot)" : "var(--_off)"} />)}</Pic>;
}
/** parts that add up to 1 */
export function SplitPic({ parts }: { parts: number[] }) {
  const tones = ["var(--_hot)", "#c98a5e", "#6f6252"];
  return <Pic>{parts.map((p, i) => <rect key={i} x={parts.slice(0, i).reduce((s, n) => s + n, 0) * 180} y="34" width={Math.max(0, p * 180 - 2)} height="26" rx="4" fill={tones[i % 3]} />)}</Pic>;
}
export function TargetPic({ value, target, max }: { value: number; target: number; max: number }) {
  const x = (target / max) * 180;
  return <Pic><rect y="40" width="180" height="14" rx="7" fill="var(--_off)" /><rect y="40" width={Math.min(1, value / max) * 180} height="14" rx="7" fill={value > target ? "#ff9270" : "#9fd356"} /><path d={`M${x} 30v34`} stroke="currentColor" strokeWidth="2" /><text x={x} y="24" textAnchor="middle" fill="var(--_soft)" fontSize="12">Target {target}</text></Pic>;
}
export function CountPic({ count }: { count: number }) {
  return <Pic>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={8 + (i % 10) * 18} cy={20 + Math.floor(i / 10) * 21} r="7" fill={i < count ? "#d99a5b" : "transparent"} stroke={i < count ? "#d99a5b" : "#4a4136"} strokeWidth="1.5" />)}</Pic>;
}

const days = ["Monday", "Tuesday", "Wednesday"];

export default function KpiTilesExample() {
  const [d, setD] = useState(2);
  const usual = `on a usual ${days[d]}`;
  const card = [0.71, 0.74, 0.79][d], sold = [164, 188, 231][d], wait = [96, 148, 122][d], left = [27, 19, 9][d];
  return (
    <div style={{ maxWidth: 780, padding: 20, borderRadius: 16, background: "#16130f", color: "#f8f0e2", font: '14px/1.35 "Gill Sans", "Trebuchet MS", system-ui, sans-serif' }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 500 }}>Crumb Lane today</h2>
        <div role="group" aria-label="Day" style={{ display: "flex", padding: 3, borderRadius: 9, background: "#221d17" }}>
          {days.map((x, i) => <button key={x} type="button" aria-pressed={i === d} onClick={() => setD(i)} style={{ height: 34, padding: "0 13px", border: 0, borderRadius: 7, background: i === d ? "#ffb938" : "none", color: i === d ? "#221d17" : "#b0a592", font: "inherit", cursor: "pointer" }}>{x.slice(0, 3)}</button>)}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(210px, 100%), 1fr))", gap: 10 }}>
        <KpiTile label="Takings" prefix="£" value={[1180, 1342, 1586][d]} change={[-4, 3, 18][d]} versus={usual} why={{ text: "The school fair order came in at noon.", rows: [["Counter", "£1,104"], ["Orders", "£482"]] }}><TrendPic values={[[4, 9, 14, 12, 16, 11, 8, 6], [5, 11, 15, 13, 17, 14, 9, 8], [7, 14, 19, 15, 22, 18, 13, 12]][d]} /></KpiTile>
        <KpiTile label="Loaves sold" value={sold} unit=" of 240" change={[-6, 2, 14][d]} versus={usual} why={{ text: "Rye was gone by two o'clock.", rows: [["Sourdough", "118"], ["Rye", "64"], ["Seeded", "49"]] }}><GoalPic share={sold / 240} /></KpiTile>
        <KpiTile label="How people paid" value={Math.round(card * 100)} unit="% card" change={[1, 2, 5][d]} versus={usual}><SplitPic parts={[card, (1 - card) * 0.7, (1 - card) * 0.3]} /></KpiTile>
        <KpiTile label="Wait at the counter" value={wait} unit=" sec" lowerIsBetter change={[-20, 23, 2][d]} versus={usual} why={{ text: "Two on the till kept it near target.", rows: [["Before ten", "164 s"], ["After ten", "88 s"]] }}><TargetPic value={wait} target={120} max={180} /></KpiTile>
        <KpiTile label="Left on the shelf" value={left} lowerIsBetter change={[12, -8, -52][d]} versus={usual}><CountPic count={left} /></KpiTile>
      </div>
    </div>
  );
}
