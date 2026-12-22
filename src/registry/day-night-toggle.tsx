"use client";

/**
 * Day and night toggle. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DayNightToggle night={dark} onChange={setDark} />
 *
 * A real switch: the sun sets into a moon and the clouds clear for stars. `--uv-size` is its height.
 */
import { useState } from "react";

const css = `
.uv-sky { --_h: var(--uv-size, 76px); --_u: calc(var(--_h) / 76); --_k: calc(var(--_h) * .816); position: relative; flex: none; width: calc(var(--_h) * 2.37); height: var(--_h); margin: 0; padding: 0; border: 0; border-radius: 99px; overflow: hidden; cursor: pointer; direction: ltr; background: linear-gradient(#5aa9f2, #8fc9ff); box-shadow: inset 0 4px 10px #0004; }
.uv-sky:focus-visible { outline: 3px solid #f7c948; outline-offset: 4px; }
.uv-sky::before { content: ""; position: absolute; inset: 0; background: linear-gradient(#1b2547, #2c3866); opacity: 0; transition: opacity .7s; }
.uv-sky span { position: absolute; }
.uv-sky i { position: absolute; display: block; border-radius: 50%; }
.uv-sky-stars { inset: 0; transform: translateY(-105%); transition: transform .7s cubic-bezier(.6, -.25, .3, 1.3); }
.uv-sky-stars i { width: calc(4 * var(--_u)); height: calc(4 * var(--_u)); background: #fff; box-shadow: 0 0 6px #fff; animation: uv-sky-twinkle 2.4s ease-in-out infinite; }
@keyframes uv-sky-twinkle { 50% { opacity: .3; transform: scale(.6); } }
.uv-sky-clouds { inset: 0; transition: transform .7s cubic-bezier(.6, -.25, .3, 1.3); }
.uv-sky-clouds i { background: #fff; }
.uv-sky-knob { top: calc(var(--_h) * .092); left: calc(var(--_h) * .092); width: var(--_k); height: var(--_k); border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 35% 30%, #fff6c4, #ffd23f 55%, #f6a823); box-shadow: 0 0 0 calc(10 * var(--_u)) #ffffff24, 0 0 0 calc(22 * var(--_u)) #ffffff14, 0 4px 10px #0004; transition: transform .7s cubic-bezier(.6, -.25, .3, 1.3); }
.uv-sky-knob::before { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 35% 30%, #f4f6fb, #cfd6e6 60%, #aab4cb); opacity: 0; transition: opacity .7s; }
.uv-sky-knob i { background: #a3adc3; box-shadow: inset 1px 1px 2px #0004; opacity: 0; transform: scale(.4); transition: .5s .25s; }
.uv-sky[aria-checked="true"]::before, .uv-sky[aria-checked="true"] .uv-sky-knob::before { opacity: 1; }
.uv-sky[aria-checked="true"] .uv-sky-knob { transform: translateX(calc(var(--_h) * 1.37)); }
.uv-sky[aria-checked="true"] .uv-sky-knob i { opacity: 1; transform: none; }
.uv-sky[aria-checked="true"] .uv-sky-stars { transform: none; }
.uv-sky[aria-checked="true"] .uv-sky-clouds { transform: translateY(105%); }
@media (prefers-reduced-motion: reduce) { .uv-sky *, .uv-sky::before, .uv-sky *::before { transition: none !important; animation: none !important; } }
`;

/* every number is out of the 180 × 76 it was drawn at: left, top, size */
const spots = (list: number[][]) => list.map(([x, y, size], i) => <i key={i} style={{ left: `calc(${x} * var(--_u))`, top: `calc(${y} * var(--_u))`, width: `calc(${size} * var(--_u))`, height: `calc(${size} * var(--_u))`, animationDelay: `${i * 0.45}s` }} />);

export function DayNightToggle({ night, onChange, label = "Dark mode" }: { night: boolean; onChange: (night: boolean) => void; label?: string }) {
  return (
    <button type="button" className="uv-sky" role="switch" aria-checked={night} aria-label={label} onClick={() => onChange(!night)}>
      <style href="uv-day-night-toggle" precedence="medium">{css}</style>
      <span className="uv-sky-stars">{spots([[26, 16, 4], [52, 42, 4], [40, 58, 3], [78, 20, 3], [94, 50, 4]])}</span>
      <span className="uv-sky-clouds">{spots([[124, 34, 56], [94, 52, 44], [64, 64, 40]])}</span>
      <span className="uv-sky-knob">{spots([[14, 12, 16], [36, 30, 9], [20, 40, 7]])}</span>
    </button>
  );
}

export default function DayNightToggleExample() {
  const [night, setNight] = useState(false);
  return (
    <div style={{ display: "grid", placeItems: "center", gap: 18, padding: 56, borderRadius: 16, background: night ? "#0d1326" : "#eaf3fb", color: night ? "#8fa0c4" : "#3d5470", transition: "background .7s, color .7s", font: "500 13px ui-sans-serif, system-ui, sans-serif" }}>
      <DayNightToggle night={night} onChange={setNight} />
      {night ? "Night" : "Day"}
      <div style={{ "--uv-size": "32px" } as React.CSSProperties}><DayNightToggle night={night} onChange={setNight} label="Dark mode, small" /></div>
    </div>
  );
}
