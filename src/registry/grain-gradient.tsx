"use client";

/**
 * Grain gradient. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <GrainGradient colors={["#ff8a5b", "#c084fc", "#fbbf24", "#f472b6"]}><h1>Warm light</h1></GrainGradient>
 *
 * Soft colour blobs drift under a film-grain layer. It is only CSS and one inline SVG, so there is nothing to run.
 * On a dark `background`, use `blend="screen"`. `speed={0}` holds it still.
 */
import type { ComponentProps, CSSProperties } from "react";

export type GrainGradientProps = ComponentProps<"div"> & {
  /** Up to four blobs. Any CSS colour, `var()` included. */
  colors?: string[];
  background?: string;
  /** Strength of the grain, 0 to 1. */
  grain?: number;
  /** `multiply` for light backgrounds, `screen` for dark ones. */
  blend?: "multiply" | "screen" | "normal";
  speed?: number;
};

const WARM = ["#ff8a5b", "#c084fc", "#fbbf24", "#f472b6"];

export function GrainGradient({ colors = WARM, background = "#f1e6d8", grain = 0.32, blend = "multiply", speed = 1, className = "", style, children, ...rest }: GrainGradientProps) {
  const vars = { background, "--_grain": grain, "--_blend": blend, "--_rate": speed || 1, "--_run": speed ? "running" : "paused", ...style } as CSSProperties;
  return (
    <div className={`uv-grain ${className}`} style={vars} {...rest}>
      <style href="uv-grain-gradient" precedence="medium">{css}</style>
      <div className="uv-grain-sky" aria-hidden="true">
        {colors.slice(0, 4).map((color, i) => <i key={i} style={{ background: color }} />)}
        <b />
      </div>
      <div className="uv-grain-in">{children}</div>
    </div>
  );
}

/* the blobs are sized from the box itself (cqmax), so a card looks like a small hero, not like a corner of one */
const css = `
.uv-grain { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); isolation: isolate; overflow: hidden; }
.uv-grain-sky { position: absolute; inset: 0; z-index: -1; overflow: hidden; container-type: size; isolation: isolate; background: inherit; }
.uv-grain-sky > i { position: absolute; border-radius: 50%; filter: blur(7cqmax); mix-blend-mode: var(--_blend);
  animation: uv-grain-float calc(var(--_t) / var(--_rate)) ease-in-out infinite alternate; animation-play-state: var(--_run); }
.uv-grain-sky > i:nth-of-type(1) { inline-size: 60cqmax; block-size: 60cqmax; left: -15cqmax; top: -20cqmax; --_t: 14s; }
.uv-grain-sky > i:nth-of-type(2) { inline-size: 55cqmax; block-size: 55cqmax; right: -20cqmax; top: -10cqmax; --_t: 18s; animation-delay: -6s; }
.uv-grain-sky > i:nth-of-type(3) { inline-size: 50cqmax; block-size: 50cqmax; left: 10cqmax; bottom: -30cqmax; --_t: 16s; animation-delay: -3s; }
.uv-grain-sky > i:nth-of-type(4) { inline-size: 40cqmax; block-size: 40cqmax; right: 5cqmax; bottom: -20cqmax; --_t: 20s; animation-delay: -9s; }
@keyframes uv-grain-float {
  33% { transform: translate(8cqmax, 6cqmax) scale(1.1); }
  66% { transform: translate(-6cqmax, 10cqmax) scale(.9); }
  100% { transform: translate(4cqmax, -6cqmax) scale(1.05); }
}
.uv-grain-sky > b { position: absolute; inset: -50%; opacity: var(--_grain); mix-blend-mode: overlay; pointer-events: none;
  animation: uv-grain-jitter .9s steps(3) infinite; animation-play-state: var(--_run);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.4 -.2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
@keyframes uv-grain-jitter { 33% { transform: translate(-3%, 2%); } 66% { transform: translate(2%, -3%); } }
.uv-grain-in { position: relative; }
.uv-grain-copy { display: grid; place-content: center; box-sizing: border-box; block-size: 100%; padding: 32px 20px; text-align: center; color: #2b1a12;
  font: 15px ui-sans-serif, system-ui, -apple-system, sans-serif; container-type: inline-size; }
.uv-grain-copy h2 { margin: 0; font-size: clamp(36px, 9cqi, 76px); font-weight: 700; letter-spacing: -.045em; line-height: .95; }
.uv-grain-copy p { margin: 16px 0 0; color: #4a3123; }
@media (prefers-reduced-motion: reduce) { .uv-grain-sky > i, .uv-grain-sky > b { animation: none; } }
`;

export default function GrainGradientExample() {
  return (
    <GrainGradient style={{ minHeight: 480 }}>
      <div className="uv-grain-copy"><h2>Warm light,<br />soft edges.</h2><p>A grain gradient background.</p></div>
    </GrainGradient>
  );
}
