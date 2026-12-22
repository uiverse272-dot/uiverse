"use client";

/**
 * Hero with a sun you can move. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SunHero title="Your roof has a day job." text="…" action={{ label: "Measure my roof", href: "/quote" }} peak={6.4} />
 *
 * One slider runs the whole day: sky, sun, windows and the power coming off the roof. The scene is a
 * paused CSS animation, and the slider only says how far along it is.
 */
import { useId, useState } from "react";

const css = `
.uv-hsun { container-type: inline-size; position: relative; isolation: isolate; min-height: 680px; color: #fff; font: 18px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; overflow: hidden; }
.uv-hsun, .uv-hsun :where(*) { box-sizing: border-box; }
.uv-hsun :where(*) { margin: 0; padding: 0; }
.uv-hsun :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-hsun :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-hsun :where(button, summary, select) { cursor: pointer; }
.uv-hsun :where(a) { color: inherit; text-decoration: none; }
.uv-hsun :where(ul, ol) { list-style: none; }
.uv-hsun :where(fieldset) { min-width: 0; border: 0; }
.uv-hsun :where(svg) { display: block; flex: none; }
/* 1s of animation is the whole day; --_t (0 to 1) picks the moment */
.uv-hsun, .uv-hsun-moves { animation: 1s linear calc(var(--_t) * -1s) paused both; }
.uv-hsun { animation-name: uv-hsun-sky; }
.uv-hsun-scene { --_low: 0%; }
.uv-hsun-in { position: relative; z-index: 1; display: grid; justify-items: start; max-width: 1140px; margin: 0 auto; padding: 64px 32px 0; }
.uv-hsun h2 { max-width: 11ch; font-size: clamp(46px, 8cqi, 100px); font-weight: 700; line-height: .95; letter-spacing: -.045em; text-wrap: balance; }
.uv-hsun-in > p { max-width: 40ch; margin: 20px 0 28px; font-weight: 500; }
.uv-hsun-in > a { padding: 16px 28px; border-radius: 99px; background: var(--uv-accent, #fff); color: var(--uv-on, #14304e); font-weight: 600; transition: scale .15s; }
.uv-hsun-in > a:hover { scale: 1.04; }
.uv-hsun-in > a:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
.uv-hsun-scene { position: absolute; z-index: -1; inset: 0; }
.uv-hsun-scene > svg { position: absolute; inset: auto 0 0; width: 100%; height: 100%; }
.uv-hsun-sun { position: absolute; width: 92px; height: 92px; margin: -46px; border-radius: 50%; background: #fff2b8; box-shadow: 0 0 80px 30px rgb(255 226 130 / .55); offset-path: none; animation-name: uv-hsun-sun !important; }
.uv-hsun-stars { position: absolute; inset: 0 0 40%; background: radial-gradient(1.5px 1.5px at 30px 40px, #fff, transparent), radial-gradient(1.5px 1.5px at 120px 90px, #fff, transparent), radial-gradient(1px 1px at 180px 20px, #fff, transparent), radial-gradient(1.2px 1.2px at 80px 150px, #fff, transparent); background-size: 220px 180px; animation-name: uv-hsun-night !important; }
.uv-hsun-lamps { animation-name: uv-hsun-lamps !important; }
.uv-hsun-shade { animation-name: uv-hsun-night !important; }
.uv-hsun-dial { position: absolute; z-index: 1; inset: auto 0 0; display: flex; align-items: center; gap: 20px; max-width: 1140px; margin: 0 auto; padding: 0 32px 22px; }
.uv-hsun-dial output { flex: none; width: 218px; font-weight: 600; font-variant-numeric: tabular-nums; }
.uv-hsun-dial output b { display: block; font-size: 28px; font-weight: 700; line-height: 1.15; }
.uv-hsun-dial input { flex: 1; min-width: 0; height: 40px; appearance: none; cursor: grab; }
.uv-hsun-dial input:active { cursor: grabbing; }
.uv-hsun-dial input::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: rgb(255 255 255 / .5); }
.uv-hsun-dial input::-moz-range-track { height: 6px; border-radius: 3px; background: rgb(255 255 255 / .5); }
.uv-hsun-dial input::-webkit-slider-thumb { appearance: none; width: 36px; height: 36px; margin-top: -15px; border: 0; border-radius: 50%; background: #ffd24d; box-shadow: 0 0 0 5px rgb(255 210 77 / .35); }
.uv-hsun-dial input::-moz-range-thumb { width: 36px; height: 36px; border: 0; border-radius: 50%; background: #ffd24d; box-shadow: 0 0 0 5px rgb(255 210 77 / .35); }
.uv-hsun-dial input:focus-visible { outline: 3px solid #fff; outline-offset: 2px; border-radius: 20px; }
[dir="rtl"] .uv-hsun-dial input { direction: ltr; }
@keyframes uv-hsun-sky { 0% { background-color: #14213f; } 15% { background-color: #a8506a; } 26% { background-color: #28759f; } 50% { background-color: #1c72ab; } 72% { background-color: #28749f; } 85% { background-color: #b9503f; } 100% { background-color: #111b36; } }
@keyframes uv-hsun-sun { 0% { left: 34%; top: 104%; } 15% { left: 44%; top: 72%; background: #ffc27a; } 30% { left: 58%; top: calc(34% + var(--_low)); background: #fff2b8; } 50% { left: 74%; top: calc(15% + var(--_low)); } 70% { left: 88%; top: calc(34% + var(--_low)); background: #fff2b8; } 85% { left: 95%; top: 72%; background: #ff9d5c; } 100% { left: 99%; top: 104%; } }
@keyframes uv-hsun-night { 0% { opacity: 1; } 22%, 78% { opacity: 0; } 100% { opacity: 1; } }
@keyframes uv-hsun-lamps { 0%, 10% { opacity: 1; } 20%, 78% { opacity: 0; } 86%, 100% { opacity: 1; } }
@container (max-width: 780px) { .uv-hsun-in { padding: 44px 20px 0; } .uv-hsun-scene { --_low: 30%; } .uv-hsun-scene > svg { bottom: 66px; height: 400px; overflow: visible; } .uv-hsun-dial { flex-direction: column; align-items: stretch; gap: 0; padding: 0 20px 14px; } .uv-hsun-dial output { width: auto; } .uv-hsun-dial input { flex: none; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .uv-hsun a { transition: none; } }
`;

export function SunHero({
  title, text, action, peak, start = 0.42,
}: {
  title: string;
  text: string;
  action: { label: string; href: string };
  /** kilowatts at noon */
  peak: number;
  /** when the scene opens: 0 is five in the morning, 1 is nine at night */
  start?: number;
}) {
  const id = useId();
  const [t, setT] = useState(start);
  const minutes = Math.round((5 + t * 16) * 12) * 5;
  const time = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  const power = (peak * Math.max(0, Math.sin(((t - 0.13) / 0.74) * Math.PI)) ** 1.3 || 0).toFixed(1);
  const says = +power ? `Making ${power} kW` : "Resting until morning";
  return (
    <section className="uv-hsun" style={{ "--_t": t } as React.CSSProperties}>
      <style href="uv-hero-sun-dial" precedence="medium">{css}</style>
      <div className="uv-hsun-scene" aria-hidden="true">
        <div className="uv-hsun-moves uv-hsun-stars" />
        <div className="uv-hsun-moves uv-hsun-sun" />
        <svg viewBox="0 0 1280 680" preserveAspectRatio="xMaxYMax slice">
          <path d="M0 520c200-70 380-60 620-10s440 20 660-40v210H0z" fill="#3f8f6a" /><path d="M0 580c260-60 520-30 760-10s380-10 520-40v300H0z" fill="#2f7355" />
          <path d="M770 380h330v210H770z" fill="#fff4e0" /><path d="M724 392L826 262h300l54 130z" fill="#41454f" />
          <g fill="#1c3f7c" stroke="#8fb4e6" strokeWidth="2.5"><path d="M796 372l32-42h62l-20 42zM814 322l32-42h62l-20 42zM882 372l20-42h62l-8 42zM906 322l18-42h62l-8 42zM968 372l6-42h62l6 42zM990 322l4-42h62l8 42zM1054 372l-6-42h62l18 42zM1074 322l-8-42h50l18 42z" /></g>
          <path d="M808 430h72v72h-72zM988 430h72v72h-72z" fill="#9fc4d6" /><path d="M902 452h62v138h-62z" fill="#d2603a" />
          <g className="uv-hsun-moves uv-hsun-shade"><path d="M0 520c200-70 380-60 620-10 60 12 110 20 160 24V392h-56l102-130h300l54 130h-80v112c60-8 120-20 180-34v400H0z" fill="#0c1430" opacity=".62" /></g>
          <g className="uv-hsun-moves uv-hsun-lamps"><path d="M808 430h72v72h-72zM988 430h72v72h-72z" fill="#ffd76a" /><path d="M844 430v72M1024 430v72" stroke="#a86a1a" strokeWidth="4" /></g>
          <path d="M1150 590c-6-60-4-80 0-100 6 20 6 60 4 100z" fill="#5b3a22" /><circle cx="1150" cy="470" r="46" fill="#2c6b4c" /><circle cx="1182" cy="496" r="30" fill="#35795a" />
        </svg>
      </div>
      <div className="uv-hsun-in"><h2>{title}</h2><p>{text}</p><a href={action.href}>{action.label}</a></div>
      <div className="uv-hsun-dial">
        <output htmlFor={id}>{time}<b>{says}</b></output>
        <input id={id} type="range" min={0} max={1} step={0.005} value={t} aria-label="Time of day" aria-valuetext={`${time}. ${says}`} onChange={(e) => setT(+e.target.value)} />
      </div>
    </section>
  );
}

export default function SunHeroExample() {
  return <SunHero title="Your roof has a day job." text="We fit the panels in two days. After that it earns its keep, even in a grey week in March." action={{ label: "Measure my roof", href: "#top" }} peak={6.4} />;
}
