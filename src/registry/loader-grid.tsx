"use client";

/**
 * Sixteen loaders. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Loader kind="orbit" />
 *   <Loader kind="bars" size={0.5} speed={1.5} label="Loading invoices" />
 *
 * Pure CSS and drawn in the text colour. Only need one? Keep its rules and its keyframes, delete
 * the rest. With reduced motion they hold still, so keep a visible label nearby for long waits.
 */
import { useState } from "react";

const css = `
.uv-load { --_t: 1.4s; display: inline-block; }
.uv-load, .uv-load *, .uv-load::before, .uv-load::after { box-sizing: border-box; }
.uv-load-arc { width: 42px; height: 42px; border: 5px solid; border-color: currentColor currentColor transparent; border-radius: 50%; animation: uv-load-arc var(--_t) linear infinite; }
@keyframes uv-load-arc { to { transform: rotate(1turn); } }
.uv-load-bars { display: flex; gap: 4px; height: 40px; }
.uv-load-bars span { width: 6px; background: currentColor; animation: uv-load-bars var(--_t) ease-in-out infinite; animation-delay: calc(var(--i) * var(--_t) / -8); }
@keyframes uv-load-bars { 0%, 100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
.uv-load-checker { width: 44px; height: 44px; background: conic-gradient(currentColor 25%, transparent 0 50%, currentColor 0 75%, transparent 0) 0 0 / 22px 22px; animation: uv-load-checker var(--_t) steps(4) infinite; }
@keyframes uv-load-checker { to { background-position: 44px 0; } }
.uv-load-orbit { width: 44px; height: 44px; border: 2px solid currentColor; border-radius: 50%; position: relative; animation: uv-load-orbit var(--_t) cubic-bezier(.5, .1, .5, .9) infinite; }
.uv-load-orbit::after { content: ""; position: absolute; width: 14px; height: 14px; border-radius: 50%; background: currentColor; top: -8px; left: 13px; }
@keyframes uv-load-orbit { to { transform: rotate(1turn); } }
.uv-load-bounce { display: flex; gap: 6px; align-items: end; height: 36px; }
.uv-load-bounce span { width: 11px; height: 11px; border-radius: 50%; background: currentColor; animation: uv-load-bounce calc(var(--_t) / 2) cubic-bezier(.3, 0, .6, 1) infinite alternate; animation-delay: calc(var(--i) * var(--_t) / 8 - var(--_t)); }
@keyframes uv-load-bounce { to { transform: translateY(-24px); } }
.uv-load-fill { width: 44px; height: 44px; border: 3px solid currentColor; background: linear-gradient(currentColor 0 0) bottom / 100% 0 no-repeat; animation: uv-load-fill var(--_t) steps(6) infinite; }
@keyframes uv-load-fill { to { background-size: 100% 100%; } }
.uv-load-flip { width: 36px; height: 36px; background: currentColor; animation: uv-load-flip var(--_t) ease-in-out infinite; }
@keyframes uv-load-flip { 0% { transform: perspective(120px); } 50% { transform: perspective(120px) rotateX(180deg); } 100% { transform: perspective(120px) rotateX(180deg) rotateY(180deg); } }
.uv-load-ripple { width: 50px; height: 50px; position: relative; }
.uv-load-ripple span { position: absolute; inset: 0; border: 4px solid currentColor; border-radius: 50%; animation: uv-load-ripple var(--_t) ease-out infinite; animation-delay: calc(var(--i) * var(--_t) / -2); }
@keyframes uv-load-ripple { from { transform: scale(0); } to { transform: scale(1); opacity: 0; } }
.uv-load-bite { width: 44px; height: 44px; position: relative; }
.uv-load-bite span { position: absolute; inset: 0 0 50%; border-radius: 44px 44px 0 0; background: currentColor; transform-origin: 50% 100%; animation: uv-load-bite calc(var(--_t) / 3) ease-in-out infinite alternate; }
.uv-load-bite span + span { transform: scaleY(-1); animation-name: uv-load-bite2; }
@keyframes uv-load-bite { from { transform: rotate(0); } to { transform: rotate(-38deg); } }
@keyframes uv-load-bite2 { from { transform: rotate(180deg); } to { transform: rotate(218deg); } }
.uv-load-barber { width: 92px; height: 16px; border: 2px solid currentColor; background: repeating-linear-gradient(-45deg, currentColor 0 7px, transparent 7px 14px) 0 0 / 19.8px 100%; animation: uv-load-barber calc(var(--_t) / 2) linear infinite; }
@keyframes uv-load-barber { to { background-position: 19.8px 0; } }
.uv-load-pulse-grid { display: grid; grid-template-columns: repeat(3, 12px); gap: 4px; }
.uv-load-pulse-grid span { height: 12px; background: currentColor; animation: uv-load-grid var(--_t) ease-in-out infinite; animation-delay: calc(var(--i) * var(--_t) / -9); }
@keyframes uv-load-grid { 50% { transform: scale(.2); } }
.uv-load-clock { width: 44px; height: 44px; border: 3px solid currentColor; border-radius: 50%; position: relative; }
.uv-load-clock::before, .uv-load-clock::after { content: ""; position: absolute; left: 17.5px; bottom: 19px; width: 3px; height: 15px; background: currentColor; transform-origin: 50% calc(100% - 1.5px); animation: uv-load-clock var(--_t) linear infinite; }
.uv-load-clock::after { height: 11px; animation-duration: calc(var(--_t) * 6); }
@keyframes uv-load-clock { to { transform: rotate(1turn); } }
.uv-load-newton { display: flex; height: 44px; border-top: 3px solid currentColor; }
.uv-load-newton span { width: 13px; height: 41px; transform-origin: 50% 0; background: radial-gradient(circle at 50% 34px, currentColor 6px, transparent 6.5px), linear-gradient(currentColor 0 0) 50% 0 / 1px 28px no-repeat; }
.uv-load-newton span:first-child { animation: uv-load-newton var(--_t) infinite; } .uv-load-newton span:last-child { animation: uv-load-newton2 var(--_t) infinite; }
@keyframes uv-load-newton { 0%, 50%, 100% { transform: none; animation-timing-function: ease-out; } 25% { transform: rotate(42deg); animation-timing-function: ease-in; } }
@keyframes uv-load-newton2 { 0%, 50%, 100% { transform: none; animation-timing-function: ease-out; } 75% { transform: rotate(-42deg); animation-timing-function: ease-in; } }
.uv-load-dial { width: 46px; height: 46px; border-radius: 50%; background: repeating-conic-gradient(currentColor 0 12deg, transparent 0 30deg); -webkit-mask: radial-gradient(circle, transparent 12px, #000 12.5px), conic-gradient(#0002, #000); -webkit-mask-composite: source-in; mask: radial-gradient(circle, transparent 12px, #000 12.5px) intersect, conic-gradient(#0002, #000); animation: uv-load-dial var(--_t) steps(12) infinite; }
@keyframes uv-load-dial { to { transform: rotate(1turn); } }
.uv-load-eclipse { width: 44px; height: 44px; border-radius: 50%; background: currentColor; overflow: hidden; }
.uv-load-eclipse::after { content: ""; display: block; width: 100%; height: 100%; border-radius: 50%; background: var(--uv-surface, #fff); animation: uv-load-eclipse var(--_t) ease-in-out infinite; }
@keyframes uv-load-eclipse { from { transform: translateX(-104%); } to { transform: translateX(104%); } }
.uv-load-typing { width: 12ch; overflow: hidden; white-space: nowrap; font: 700 15px/1.3 "Courier New", monospace; border-right: 9px solid currentColor; animation: uv-load-typing calc(var(--_t) * 2) steps(12) infinite; }
.uv-load-typing::before { content: "One moment.."; }
@keyframes uv-load-typing { from { width: 0; } 70%, 100% { width: 12ch; } }
@media (prefers-reduced-motion: reduce) { .uv-load, .uv-load *, .uv-load::before, .uv-load::after { animation: none !important; } }
`;

/* how many spans each one is drawn with */
const parts = { arc: 0, bars: 5, checker: 0, orbit: 0, bounce: 3, fill: 0, flip: 0, ripple: 2, bite: 2, barber: 0, "pulse-grid": 9, clock: 0, newton: 5, dial: 0, eclipse: 0, typing: 0 };
export type LoaderKind = keyof typeof parts;
export const loaderKinds = Object.keys(parts) as LoaderKind[];

export function Loader({ kind = "arc", size = 1, speed = 1, label = "Loading" }: { kind?: LoaderKind; /** 1 is about 44px */ size?: number; speed?: number; label?: string }) {
  return (
    <>
      <style href="uv-loader-grid" precedence="medium">{css}</style>
      <span role="status" aria-label={label} className={`uv-load uv-load-${kind}`} style={{ "--_t": `${1.4 / speed}s`, zoom: size } as React.CSSProperties}>
        {Array.from({ length: parts[kind] }, (_, i) => <span key={i} style={{ "--i": i } as React.CSSProperties} />)}
      </span>
    </>
  );
}

export default function LoaderGridExample() {
  const [speed, setSpeed] = useState(1);
  const [size, setSize] = useState(1);
  const range = (label: string, value: number, set: (v: number) => void, min: number, max: number) => <label style={{ display: "flex", alignItems: "center", gap: 10 }}>{label}<input type="range" min={min} max={max} step={0.1} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: 120, accentColor: "#000" }} /></label>;
  return (
    <div style={{ background: "#fff", color: "#000", border: "1px solid", font: '14px/1.2 "Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", overflow: "hidden" }}>
        {loaderKinds.map((kind) => (
          <div key={kind} style={{ display: "grid", gridTemplateRows: "1fr auto", height: 132, padding: "8px 9px", borderBottom: "1px solid", borderInlineEnd: "1px solid" }}>
            <div style={{ display: "grid", placeItems: "center" }}><Loader kind={kind} speed={speed} size={size} label={kind} /></div>
            {kind}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 26px", padding: "12px 14px" }}>{range("Speed", speed, setSpeed, 0.4, 2.4)}{range("Size", size, setSize, 0.6, 1.4)}</div>
    </div>
  );
}
