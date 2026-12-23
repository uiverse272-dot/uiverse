"use client";

/**
 * Logo reveal. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <LogoReveal name="Sixfold" tag="Studio" shapes={["M60 60 C…Z", "…"]} />
 *
 * A mark draws itself stroke by stroke, fills, and the name rises in letter by letter. Pass your own `shapes` (SVG path
 * data) and their `viewBox`. Give it a new `key` to play it again. It is only CSS, so it plays before React has loaded.
 */
import { useState, type ComponentProps, type CSSProperties } from "react";

export type LogoShape = string | { d: string; transform?: string; opacity?: number };

export type LogoRevealProps = Omit<ComponentProps<"span">, "children"> & {
  name: string;
  tag?: string;
  /** Drawn in this order. */
  shapes?: LogoShape[];
  viewBox?: string;
  color?: string;
};

/* one petal, a lens from the centre outward, turned six times */
const PETALS: LogoShape[] = Array.from({ length: 6 }, (_, i) => ({ d: "M60 60C48 44 50 18 60 6C70 18 72 44 60 60Z", transform: `rotate(${i * 60} 60 60)`, opacity: i % 2 ? 1 : 0.55 }));
/** Scripts whose letters join or stack must stay whole. */
const JOINED = /[\u0590-\u109f\u1780-\u17ff]/;

export function LogoReveal({ name, tag, shapes = PETALS, viewBox = "0 0 120 120", color = "#d7ff3a", className = "", style, ...rest }: LogoRevealProps) {
  const letters = JOINED.test(name) ? [name] : [...name];
  const n = (i: number) => ({ "--_i": i }) as CSSProperties;
  return (
    <span className={`uv-logo ${className}`} style={{ "--_c": color, "--_after": `${0.7 + shapes.length * 0.1}s`, ...style } as CSSProperties} {...rest}>
      <style href="uv-logo-reveal" precedence="medium">{css}</style>
      <svg viewBox={viewBox} aria-hidden="true">
        <g>
          {shapes.map((s, i) => {
            const { d, transform, opacity = 1 } = typeof s === "string" ? { d: s } : s;
            return <path key={i} d={d} transform={transform} pathLength={1} fillOpacity={opacity} style={n(i)} />;
          })}
        </g>
      </svg>
      <span className="uv-logo-text">
        <span className="uv-logo-sr">{name}</span>
        <span className="uv-logo-name" dir={letters.length > 1 ? "ltr" : undefined} aria-hidden="true">{letters.map((c, i) => <span key={i} style={n(i)}>{c}</span>)}</span>
        {tag && <span className="uv-logo-tag">{tag}</span>}
      </span>
    </span>
  );
}

const css = `
.uv-logo { position: relative; display: inline-flex; align-items: center; gap: .34em; max-inline-size: 100%; font: 700 64px/1 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
.uv-logo svg { flex: none; inline-size: 1.875em; block-size: 1.875em; overflow: visible; }
.uv-logo g { transform-box: view-box; transform-origin: 50% 50%; animation: uv-logo-turn 1.6s cubic-bezier(.6, 0, .2, 1) .2s backwards; }
@keyframes uv-logo-turn { from { transform: rotate(-60deg) scale(.85); } }
.uv-logo path { fill: var(--_c); stroke: var(--_c); stroke-width: 1.6; stroke-opacity: 0; stroke-dasharray: 1;
  animation: uv-logo-draw 1s cubic-bezier(.6, 0, .2, 1) calc(var(--_i) * 90ms) backwards, uv-logo-ink calc(1.6s + var(--_i) * 60ms) linear backwards; }
@keyframes uv-logo-draw { from { stroke-dashoffset: 1; } }
@keyframes uv-logo-ink { 0%, 62% { fill-opacity: 0; stroke-opacity: 1; } }
.uv-logo-text { display: grid; min-inline-size: 0; }
.uv-logo-name { display: block; text-align: -webkit-match-parent; text-align: match-parent; overflow: hidden; white-space: nowrap; letter-spacing: -.05em; padding-block-end: .12em; margin-block-end: -.12em; }
.uv-logo-name > span { display: inline-block; white-space: pre; animation: uv-logo-rise .8s cubic-bezier(.2, .8, .2, 1) calc(var(--_after) + var(--_i) * 45ms) backwards; }
@keyframes uv-logo-rise { from { transform: translateY(115%); } }
.uv-logo-tag { margin-block-start: .62em; font-size: .203em; font-weight: 400; letter-spacing: .3em; text-transform: uppercase; opacity: .62; animation: uv-logo-fade .8s calc(var(--_after) + .6s) backwards; }
@keyframes uv-logo-fade { from { opacity: 0; } }
.uv-logo-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-logo-demo { display: grid; justify-items: center; gap: 48px; padding: 96px 16px 28px; background: #0e0f0c; color: #f1f0e8; container-type: inline-size; }
.uv-logo-demo .uv-logo { font-size: clamp(34px, 12cqi, 64px); }
.uv-logo-demo button { min-block-size: 44px; padding: 0 20px; border: 1px solid #55564c; border-radius: 99px; background: none; color: inherit; font: 14px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; cursor: pointer; }
.uv-logo-demo button:hover { background: #ffffff14; }
.uv-logo-demo button:focus-visible { outline: 2px solid #d7ff3a; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .uv-logo g, .uv-logo path, .uv-logo-name > span, .uv-logo-tag { animation: none; } }
`;

export default function LogoRevealExample() {
  const [n, setN] = useState(0);
  return (
    <div className="uv-logo-demo">
      <LogoReveal key={n} name="Sixfold" tag="Studio" />
      <button type="button" onClick={() => setN(n + 1)}>Play again</button>
    </div>
  );
}
