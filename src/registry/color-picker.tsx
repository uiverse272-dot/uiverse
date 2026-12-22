"use client";

/**
 * Colour picker. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   const [color, setColor] = useState("#e4572e");
 *   <ColorPicker value={color} onChange={setColor} swatches={["#e4572e", "#29335c"]} />
 *
 * The value is always hex: #rrggbb, or #rrggbbaa once it is see-through. The text box shows HEX,
 * RGB, HSL or OKLCH and accepts any CSS colour, names included. contrast(a, b) is exported too.
 */
import { useRef, useState, useSyncExternalStore } from "react";

const css = `
.uv-color, .uv-color * { box-sizing: border-box; }
.uv-color { display: grid; gap: 14px; color: #1b1b1a; font-size: 14px; line-height: 1.35; }
.uv-color button, .uv-color input, .uv-color select { margin: 0; padding: 0; border: 0; color: inherit; font: inherit; }
.uv-color button { background: none; cursor: pointer; }
.uv-color :focus-visible { outline: 2px solid #1b1b1a; outline-offset: 2px; }
.uv-color-field { position: relative; height: 200px; border-radius: 8px; direction: ltr; touch-action: none; cursor: crosshair; background: linear-gradient(to top, #000, #0000), linear-gradient(to right, #fff, hsl(var(--h) 100% 50%)); }
.uv-color .uv-color-knob { position: absolute; width: 24px; height: 24px; margin: -12px; border: 3px solid #fff; border-radius: 50%; background: var(--solid); box-shadow: 0 0 0 1px #0006, 0 2px 6px #0004; }
.uv-color-bars { display: flex; align-items: center; gap: 12px; }
.uv-color-bars > div { flex: 1; display: grid; gap: 12px; }
.uv-color [type="range"] { appearance: none; width: 100%; height: 14px; border-radius: 7px; direction: ltr; background: linear-gradient(to right, red, #ff0, lime, cyan, blue, #f0f, red); --t: hsl(var(--h) 100% 50%); cursor: pointer; }
.uv-color [type="range"][data-alpha] { background: linear-gradient(to right, #0000, var(--solid)), repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 14px 14px; --t: var(--solid); }
.uv-color [type="range"]::-webkit-slider-thumb { appearance: none; width: 22px; height: 22px; border: 3px solid #fff; border-radius: 50%; background: var(--t); box-shadow: 0 0 0 1px #0006, 0 1px 4px #0004; }
.uv-color [type="range"]::-moz-range-thumb { width: 16px; height: 16px; border: 3px solid #fff; border-radius: 50%; background: var(--t); box-shadow: 0 0 0 1px #0006; }
.uv-color svg { width: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; }
.uv-color .uv-color-eye { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid #d6d6d0; border-radius: 9px; }
.uv-color-eye:hover { background: #ecece8; }
.uv-color-text { display: flex; height: 42px; border: 1px solid #a9a9a2; border-radius: 9px; overflow: hidden; background: #fff; direction: ltr; }
.uv-color-text:focus-within { outline: 2px solid #1b1b1a; }
.uv-color-text[data-bad] { border-color: #c22b1d; }
.uv-color .uv-color-text select { padding: 0 8px; background: #ecece8; outline: 0; }
.uv-color .uv-color-text input { flex: 1; min-width: 0; padding: 0 10px; background: none; outline: 0; font: 13px "SF Mono", Menlo, monospace; }
.uv-color-saved { display: flex; flex-wrap: wrap; gap: 7px; }
.uv-color-saved button { width: 28px; height: 28px; border-radius: 7px; box-shadow: inset 0 0 0 1px #0002; transition: transform .12s; }
.uv-color-saved button:hover { transform: scale(1.12); }
@media (prefers-reduced-motion: reduce) { .uv-color * { transition: none !important; } }
`;

type Hsva = { h: number; s: number; v: number; a: number };
type Rgb = [number, number, number];
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const two = (n: number) => Math.round(n).toString(16).padStart(2, "0");

function toRgb({ h, s, v }: Hsva): Rgb {
  return [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * clamp(Math.min(k, 4 - k)))); }) as Rgb;
}
function toHsva([r, g, b]: Rgb, a: number, hue: number): Hsva {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? hue : (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; /* greys keep the hue you were on */
  return { h, s: max ? d / max : 0, v: max / 255, a };
}
const toHex = (c: Hsva) => `#${toRgb(c).map(two).join("")}${c.a < 1 ? two(c.a * 255) : ""}`;
function fromHex(hex: string, hue = 0): Hsva {
  const long = hex.length < 6 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex;
  const [r = 0, g = 0, b = 0, a = 255] = (long.match(/[0-9a-f]{2}/gi) ?? []).map((x) => parseInt(x, 16));
  return toHsva([r, g, b], a / 255, hue);
}

const linear = (n: number) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (c: Rgb) => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
/** WCAG contrast of two solid hex colours: 4.5 or more is readable as body text. */
export function contrast(a: string, b: string) {
  const [x, y] = [a, b].map((c) => luminance(toRgb(fromHex(c))));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
function oklch(c: Rgb) {
  const [r, g, b] = c.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, C = Math.hypot(A, B);
  return `${(0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s).toFixed(3)} ${C.toFixed(3)} ${C < 0.002 ? 0 : (((Math.atan2(B, A) * 180) / Math.PI + 360) % 360).toFixed(1)}`;
}
const formats = ["HEX", "RGB", "HSL", "OKLCH"] as const;
type Format = (typeof formats)[number];

/** Writes a colour as hex, rgb(), hsl() or oklch(). */
export function formatColor(c: Hsva, as: Format) {
  const alpha = c.a < 1 ? ` / ${Math.round(c.a * 100)}%` : "";
  if (as === "RGB") return `rgb(${toRgb(c).join(" ")}${alpha})`;
  if (as === "OKLCH") return `oklch(${oklch(toRgb(c))}${alpha})`;
  if (as === "HEX") return toHex(c);
  const l = c.v * (1 - c.s / 2), s = l > 0 && l < 1 ? (c.v - l) / Math.min(l, 1 - l) : 0;
  return `hsl(${Math.round(c.h) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${alpha})`;
}
/* let the browser read whatever was typed: any CSS colour works */
function parse(text: string, hue: number): Hsva | null {
  const s = /^[0-9a-f]{3,8}$/i.test(text.trim()) ? `#${text.trim()}` : text.trim();
  if (!CSS.supports("color", s) || /^(inherit|initial|unset|revert|currentcolor|var)/i.test(s)) return null;
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d")!;
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
  return a ? toHsva([r, g, b], a / 255, hue) : null;
}

type Dropper = { new (): { open(): Promise<{ sRGBHex: string }> } };
const dropper = () => (window as unknown as { EyeDropper?: Dropper }).EyeDropper;

export function ColorPicker({ value, onChange, swatches = [] }: { value: string; onChange: (hex: string) => void; swatches?: string[] }) {
  const [c, setC] = useState(() => fromHex(value));
  const [format, setFormat] = useState<Format>("HEX");
  const [draft, setDraft] = useState<string | null>(null); /* what is being typed */
  const [invalid, setInvalid] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const hasDropper = useSyncExternalStore(() => () => {}, () => Boolean(dropper()), () => false);

  /* hex can't hold the hue of a grey, so the picker keeps its own and follows `value` only when it differs */
  if (value.toLowerCase() !== toHex(c) && toHex(fromHex(value)) !== toHex(c)) setC(fromHex(value, c.h));

  function set(to: Partial<Hsva>) {
    const next = { ...c, ...to };
    setC(next);
    onChange(toHex(next));
  }
  function drag(e: React.PointerEvent) {
    if (!e.buttons) return;
    const b = field.current!.getBoundingClientRect();
    set({ s: clamp((e.clientX - b.left) / b.width), v: 1 - clamp((e.clientY - b.top) / b.height) });
  }
  function type(text: string) {
    setDraft(text);
    const next = parse(text, c.h);
    setInvalid(!next);
    if (next) set(next);
  }
  return (
    <div className="uv-color" style={{ "--h": c.h, "--solid": toHex({ ...c, a: 1 }) } as React.CSSProperties}>
      <style href="uv-color-picker" precedence="medium">{css}</style>
      <div ref={field} className="uv-color-field" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }} onPointerMove={drag}>
        <button
          type="button" className="uv-color-knob" style={{ left: `${c.s * 100}%`, top: `${(1 - c.v) * 100}%` }} aria-label="Shade. Arrow keys change saturation and brightness"
          onKeyDown={(e) => {
            const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
            if (!d) return;
            e.preventDefault();
            const n = e.shiftKey ? 0.1 : 0.01;
            set({ s: clamp(c.s + d[0] * n), v: clamp(c.v + d[1] * n) });
          }}
        />
      </div>
      <div className="uv-color-bars">
        <div>
          <input type="range" max={360} aria-label="Hue" value={Math.round(c.h)} onChange={(e) => set({ h: Number(e.target.value) })} />
          <input type="range" max={100} aria-label="Opacity" data-alpha="" value={Math.round(c.a * 100)} onChange={(e) => set({ a: Number(e.target.value) / 100 })} />
        </div>
        {hasDropper ? (
          <button type="button" className="uv-color-eye" aria-label="Pick from the screen" onClick={async () => { try { set(fromHex((await new (dropper()!)().open()).sRGBHex, c.h)); } catch { /* closed with Escape */ } }}>
            <svg viewBox="0 0 24 24"><path d="m13 7 4 4M4 20l1-4 9-9 3 3-9 9-4 1Zm11-14 1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L18.5 9.5" /></svg>
          </button>
        ) : null}
      </div>
      <div className="uv-color-text" data-bad={invalid || undefined}>
        <select aria-label="Format" value={format} onChange={(e) => setFormat(e.target.value as Format)}>{formats.map((f) => <option key={f}>{f}</option>)}</select>
        <input aria-label="Colour value" aria-invalid={invalid} spellCheck={false} autoComplete="off" value={draft ?? formatColor(c, format)} onChange={(e) => type(e.target.value)} onBlur={() => { setDraft(null); setInvalid(false); }} />
      </div>
      {swatches.length ? <div className="uv-color-saved" role="group" aria-label="Swatches">{swatches.map((s) => <button key={s} type="button" aria-label={`Use ${s}`} style={{ background: s }} onClick={() => set(fromHex(s, c.h))} />)}</div> : null}
    </div>
  );
}

export default function ColorPickerExample() {
  const [color, setColor] = useState("#e4572e");
  const solid = color.slice(0, 7), white = contrast(solid, "#ffffff"), black = contrast(solid, "#1b1b1a");
  const text = white >= 4.5 || white > black ? "#fff" : "#1b1b1a";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))", maxWidth: 620, borderRadius: 16, overflow: "hidden", background: "#fafaf8", font: '14px/1.35 "Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ padding: 16 }}><ColorPicker value={color} onChange={setColor} swatches={["#e4572e", "#f3a712", "#29335c", "#669bbc", "#a8c686", "#5b2a86"]} /></div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 24, padding: 20, background: solid, color: text }}>
        <b style={{ fontSize: 34, letterSpacing: "-.03em" }}>{color}</b>
        <div>{([["White", white, "#fff"], ["Black", black, "#1b1b1a"]] as const).map(([n, r, c]) => <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderTop: "1px solid" }}><b style={{ fontSize: 20, color: c }}>{n}</b>{r.toFixed(1)}:1 {r >= 7 ? "great" : r >= 4.5 ? "good" : r >= 3 ? "large only" : "too low"}</div>)}</div>
      </div>
    </div>
  );
}
