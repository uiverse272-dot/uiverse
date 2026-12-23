"use client";

/**
 * Screen print comparison. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PrintWipe label="Reveal the colour" before={<img src="/drawing.png" alt="" />} after={<img src="/print.png" alt="" />} />
 *
 * Drag across to wipe from one picture to another. It is a real range input underneath, so arrow keys, Home and End work
 * and a screen reader hears a slider. Both sides can be anything; make them the same shape.
 */
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react";

export type PrintWipeProps = Omit<ComponentProps<"div">, "children" | "onChange"> & {
  /** Names the slider. */
  label: string;
  /** Underneath, seen past the handle. */
  before: ReactNode;
  /** On top, seen up to the handle. */
  after: ReactNode;
  /** How much of `after` shows, 0 to 100. Leave it out and it keeps track itself. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
};

export function PrintWipe({ label, before, after, value, defaultValue = 50, onChange, className = "", style, ...rest }: PrintWipeProps) {
  const [own, setOwn] = useState(defaultValue), at = Math.max(0, Math.min(100, value ?? own));
  return (
    <div className={`uv-wipe ${className}`} style={{ "--_at": `${at}%`, ...style } as CSSProperties} {...rest}>
      <style href="uv-print-wipe" precedence="medium">{css}</style>
      <div>{before}</div>
      <div className="uv-wipe-top">{after}</div>
      <input type="range" aria-label={label} min={0} max={100} value={at} aria-valuetext={`${Math.round(at)}%`} onChange={(e) => { setOwn(+e.target.value); onChange?.(+e.target.value); }} />
      <span className="uv-wipe-bar" aria-hidden="true"><i>↔</i></span>
    </div>
  );
}

const css = `
.uv-wipe { position: relative; overflow: hidden; border-radius: var(--uv-radius, 6px); }
.uv-wipe, .uv-wipe * { box-sizing: border-box; }
.uv-wipe > div > * { display: block; inline-size: 100%; }
.uv-wipe-top { position: absolute; inset: 0; clip-path: inset(0 calc(100% - var(--_at)) 0 0); }
.uv-wipe:dir(rtl) .uv-wipe-top { clip-path: inset(0 0 0 calc(100% - var(--_at))); }
/* the input lies over everything and can't be seen; a hair-thin thumb keeps the handle exactly under the pointer */
.uv-wipe input { position: absolute; inset: 0; z-index: 2; appearance: none; -webkit-appearance: none; inline-size: 100%; block-size: 100%; margin: 0; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
.uv-wipe input::-webkit-slider-thumb { -webkit-appearance: none; inline-size: 1px; block-size: 100%; }
.uv-wipe input::-moz-range-thumb { inline-size: 1px; block-size: 100%; border: 0; }
.uv-wipe-bar { position: absolute; z-index: 1; inset-block: 0; inset-inline-start: var(--_at); inline-size: 2px; margin-inline-start: -1px; background: #fff; pointer-events: none; }
.uv-wipe-bar i { position: absolute; inset-block-start: 50%; inset-inline-start: 50%; display: grid; place-items: center; inline-size: 44px; block-size: 44px; margin: -22px; border-radius: 50%; background: #fff; color: #111; font: 24px/1 system-ui, sans-serif; box-shadow: 0 3px 12px #0004; }
.uv-wipe input:focus-visible ~ .uv-wipe-bar i { outline: 3px solid var(--uv-accent, #1f6feb); outline-offset: 2px; }
.uv-wipe-demo { display: grid; justify-content: center; grid-template-columns: minmax(0, 560px); gap: 20px; padding: 40px 20px; background: #282624; color: #f6ebd6; font: 14px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; }
.uv-wipe-demo > div:not(.uv-wipe) { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 12px; }
.uv-wipe-demo h2 { margin: 0; font: italic 32px Georgia, "Iowan Old Style", "Times New Roman", serif; }
.uv-wipe-demo button { min-block-size: 44px; padding: 0 16px; border: 1px solid #f6ebd64d; border-radius: 99px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-wipe-demo button:hover { background: #ffffff14; }
.uv-wipe-demo button:focus-visible { outline: 3px solid #ff845a; outline-offset: 3px; }
.uv-wipe-demo > div:last-child { font: 12px/1.5 ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .055em; text-transform: uppercase; }
`;

/** A sample print: three flowers, as line work or in two inks on coloured paper. */
function Botanica({ inks }: { inks?: { paper: string; leaf: string; flower: string } }) {
  const { paper = "#f5f0df", leaf = "none", flower = "none" } = inks ?? {};
  return (
    <svg viewBox="0 0 560 366" aria-hidden="true">
      <rect width="560" height="366" fill={paper} />
      <g stroke={inks ? "#221d17" : "#544c37"}>
        {[[112, 130, 1], [291, 92, 0.75], [414, 190, 1.18]].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M0 0Q-20 160 62 390" strokeWidth="5" fill="none" />
            {[0, 1, 2, 3, 4].map((j) => <path key={j} transform={`translate(${j * 6} ${90 + j * 43}) scale(${j % 2 ? -1 : 1} 1)`} d="M0 0Q65 -65 112 -53Q80 22 0 0" fill={leaf} />)}
            {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cy="-49" rx="16" ry="45" transform={`rotate(${((i * 360) / 14).toFixed(2)})`} fill={flower} />)}
            <circle r="27" fill={leaf} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const INKS = [{ paper: "#faac78", leaf: "#163d33", flower: "#e5381e" }, { paper: "#b8dbe6", leaf: "#252576", flower: "#ff8739" }];

export default function PrintWipeExample() {
  const [n, setN] = useState(0);
  return (
    <div className="uv-wipe-demo">
      <div><h2>Botanica</h2><button type="button" onClick={() => setN(1 - n)}>Switch inks</button></div>
      <PrintWipe label="Reveal the ink" before={<Botanica />} after={<Botanica inks={INKS[n]} />} />
      <div><span>Ink layers</span><span>Line drawing</span></div>
    </div>
  );
}
