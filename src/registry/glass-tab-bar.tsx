"use client";

/**
 * Liquid glass tab bar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <GlassTabBar items={[{ value: "today", label: "Today", icon: <Basket /> }]} value={tab} onChange={setTab} panelId="page" />
 *
 * Slide the lens with a finger, tap, or use the arrow keys. Put it in a fixed or absolute box over
 * your page. `useGlass(ref)` gives any other element the same rim. Chrome and Edge bend the view
 * behind it, other browsers get frosted glass. An ancestor with opacity or a filter stops both.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";

const css = `
.uv-glass, .uv-glass * { box-sizing: border-box; }
.uv-glass { --_tint: var(--uv-surface, #fff); --_r: var(--uv-radius, 38px); --_dir: 1; position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); width: 100%; max-width: 430px; height: 76px; margin-inline: auto; padding: 6px; border-radius: var(--_r); background: color-mix(in srgb, var(--_tint) 30%, transparent); color: var(--uv-ink, #2a1712); font: 700 12px/1.3 "Avenir Next", "Segoe UI", system-ui, sans-serif; backdrop-filter: blur(9px) saturate(1.5); -webkit-backdrop-filter: blur(9px) saturate(1.5); box-shadow: 0 12px 34px #4a1c0838, inset 0 0 0 1px color-mix(in srgb, var(--_tint) 44%, transparent), inset 0 1.5px 1px var(--_tint), inset 0 -8px 14px color-mix(in srgb, var(--_tint) 19%, transparent); touch-action: none; user-select: none; -webkit-user-select: none; }
.uv-glass:dir(rtl) { --_dir: -1; }
.uv-glass button { position: relative; z-index: 1; display: grid; justify-items: center; align-content: center; gap: 3px; margin: 0; padding: 0 2px; border: 0; border-radius: calc(var(--_r) - 6px); background: none; color: inherit; font: inherit; text-shadow: 0 0 2px var(--_tint), 0 0 6px var(--_tint); cursor: pointer; }
.uv-glass button:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
.uv-glass button span { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-glass svg { display: block; width: 24px; height: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; transition: transform .3s cubic-bezier(.2, 1.6, .4, 1); }
.uv-glass [aria-selected="true"] svg { transform: translateY(-1px) scale(1.12); fill: color-mix(in srgb, var(--_tint) 69%, transparent); }
.uv-glass-lens { position: absolute; inset-block: 6px; inset-inline-start: 6px; width: calc((100% - 12px) / var(--_n)); border-radius: calc(var(--_r) - 6px); background: color-mix(in srgb, var(--_tint) 36%, transparent); box-shadow: 0 4px 14px #4a1c0826, inset 0 0 0 1px color-mix(in srgb, var(--_tint) 63%, transparent), inset 0 2px 2px var(--_tint), inset 0 -5px 9px color-mix(in srgb, var(--uv-accent, #ffb86b) 25%, transparent); translate: calc(var(--_at) * var(--_dir) * 100%); pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .uv-glass svg { transition: none; } }
`;

/**
 * Bends whatever is behind an element, the way thick glass does at its rim. It draws a map of how far
 * to look aside for the element's own shape, and an SVG filter reads that map as a backdrop.
 */
export function useGlass(ref: RefObject<HTMLElement | null>, { rim = 18, pull = 40, blur = 1 } = {}) {
  const id = `uv-glass-${useId().replace(/\W/g, "")}`;
  useEffect(() => {
    const el = ref.current;
    /* others accept a url() backdrop but draw nothing, so CSS.supports can't tell */
    if (!el || !/Chrome\//.test(navigator.userAgent)) return;
    const holder = document.body.appendChild(document.createElement("div"));
    const size = new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = canvas.getContext("2d")!;
      const map = g.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
        const ax = Math.max(qx, 0), ay = Math.max(qy, 0), out = Math.hypot(ax, ay);
        const deep = r - out - Math.min(Math.max(qx, qy), 0); /* distance in from the edge */
        const nx = out ? ax / out : +(qx > qy), ny = out ? ay / out : +(qy >= qx);
        const bend = Math.max(0, 1 - deep / rim) ** 2;
        map.data.set([128 - Math.sign(px) * nx * bend * 127, 128 - Math.sign(py) * ny * bend * 127, 128, 255], i);
      }
      g.putImageData(map, 0, 0);
      holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${canvas.toDataURL()}" width="${w}" height="${h}" result="m"/><feDisplacementMap in="b" in2="m" scale="${pull}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
      el.style.backdropFilter = `url(#${id})`;
    });
    size.observe(el);
    return () => {
      size.disconnect();
      holder.remove();
      el.style.backdropFilter = "";
    };
  }, [ref, id, rim, pull, blur]);
}

export type GlassTab = { value: string; label: string; icon: ReactNode };

export function GlassTabBar({
  items, value, onChange, label = "Sections", panelId,
}: {
  items: GlassTab[];
  value: string;
  onChange: (value: string) => void;
  /** names the bar for screen readers */
  label?: string;
  /** id of the element with role="tabpanel" that these tabs change */
  panelId?: string;
}) {
  const at = Math.max(0, items.findIndex((t) => t.value === value));
  const [first] = useState(at); /* never changes, so React leaves --_at to the spring */
  const [held, setHeld] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const go = useRef<(goal: number, held: boolean) => void>(() => {});
  useGlass(bar, { rim: 30, pull: 74, blur: 1.4 });

  /* a spring, in tabs per second; the lens stretches with its speed */
  useEffect(() => {
    let x = first, v = 0, goal = first, lift = 1, frame = 0, last = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      v += (285 * (goal - x) - 19.7 * v) * dt;
      x += v * dt;
      const done = matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(goal - x) + Math.abs(v) < 0.005;
      if (done) { x = goal; v = 0; }
      const stretch = Math.min(Math.abs(v) * 0.04, 0.34);
      lens.current!.style.setProperty("--_at", String(x));
      lens.current!.style.scale = `${lift + stretch} ${lift - stretch / 2}`;
      frame = done ? 0 : requestAnimationFrame(step);
    };
    go.current = (to, up) => {
      goal = to;
      lift = up ? 1.1 : 1;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    return () => cancelAnimationFrame(frame);
  }, [first]);
  useEffect(() => { if (!held) go.current(at, false); }, [at, held]);

  const pick = (i: number) => {
    bar.current!.querySelectorAll<HTMLElement>("[role=tab]")[i].focus({ preventScroll: true });
    if (i !== at) onChange(items[i].value);
  };
  /* where the finger is, in tabs from the start of the bar */
  const under = (e: PointerEvent) => {
    const r = bar.current!.getBoundingClientRect(), rtl = getComputedStyle(bar.current!).direction === "rtl";
    const i = ((rtl ? r.right - e.clientX : e.clientX - r.left) - 6) / ((r.width - 12) / items.length) - 0.5;
    return Math.max(0, Math.min(items.length - 1, i));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1, n = items.length;
    const to = { ArrowLeft: (at - flip + n) % n, ArrowRight: (at + flip + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
  };

  return (
    <div
      ref={bar} className="uv-glass" role="tablist" aria-label={label} style={{ "--_n": items.length } as CSSProperties} onKeyDown={onKeyDown}
      onPointerDown={(e) => { if (e.button || !e.isPrimary) return; e.currentTarget.setPointerCapture(e.pointerId); setHeld(true); go.current(under(e), true); }}
      onPointerMove={(e) => held && go.current(under(e), true)}
      onPointerUp={(e) => { if (held) { setHeld(false); pick(Math.round(under(e))); } }}
      onLostPointerCapture={() => setHeld(false)}
    >
      <style href="uv-glass-tab-bar" precedence="medium">{css}</style>
      <span ref={lens} className="uv-glass-lens" role="presentation" style={{ "--_at": first } as CSSProperties} />
      {items.map((t, i) => (
        <button key={t.value} type="button" role="tab" aria-selected={i === at} aria-controls={panelId} tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}>
          {t.icon}<span>{t.label}</span>
        </button>
      ))}
    </div>
  );
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const tabs: (GlassTab & { title: string })[] = [
  { value: "today", label: "Today", title: "In the crates today", icon: <Icon d="M4 10h16l-1.6 9.2a1 1 0 0 1-1 .8H6.6a1 1 0 0 1-1-.8zM8 10l3-6M16 10l-3-6" /> },
  { value: "stalls", label: "Stalls", title: "Stalls near you", icon: <Icon d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /> },
  { value: "orders", label: "Orders", title: "Your orders", icon: <Icon d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5" /> },
  { value: "you", label: "You", title: "Your favourites", icon: <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.5-6 8-6s8 2 8 6z" /> },
];
const crates: [string, string, ReactNode][] = [
  ["Oranges", "#ffb43d", <g key="o" fill="none"><circle cx="100" cy="122" r="68" fill="#ff9330" stroke="#ff7a1a" strokeWidth="8" /><circle cx="100" cy="122" r="61" stroke="#fff0cf" strokeWidth="6" /><path d="M39 122h122M100 61v122M57 79l86 86M143 79l-86 86" stroke="#fff0cf" strokeWidth="6" /></g>],
  ["Watermelon", "#8fd3a0", <g key="w"><path d="M14 92h172a86 86 0 0 1-172 0z" fill="#1f7a45" /><path d="M28 92h144a72 72 0 0 1-144 0z" fill="#fff6e6" /><path d="M36 92h128a64 64 0 0 1-128 0z" fill="#f0443c" /><path d="M70 106v6M100 114v6M130 106v6M84 130v6M116 130v6" stroke="#2a1712" strokeWidth="8" strokeLinecap="round" /></g>],
  ["Figs", "#cdb4f0", <g key="f"><path d="M100 48c10 24 58 40 58 82a58 52 0 0 1-116 0c0-42 48-58 58-82z" fill="#4c2370" /><path d="M100 84c6 14 34 24 34 48a34 32 0 0 1-68 0c0-24 28-34 34-48z" fill="#ffe3d0" /><circle cx="100" cy="134" r="23" fill="#e2446a" /></g>],
  ["Blueberries", "#b9dcff", <g key="b" fill="#2c4fa8" stroke="#142a66" strokeWidth="5"><circle cx="66" cy="104" r="27" /><circle cx="122" cy="96" r="27" /><circle cx="94" cy="146" r="27" /><circle cx="148" cy="144" r="27" /></g>],
];

export default function GlassTabBarExample() {
  const [tab, setTab] = useState("today");
  const at = tabs.findIndex((t) => t.value === tab);
  return (
    <div style={{ position: "relative", height: 560, overflow: "hidden", borderRadius: 24, background: "#fff1d6", color: "#2a1712", font: '600 15px/1.3 "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <div id="crates" role="tabpanel" aria-label={tabs[at].title} tabIndex={0} style={{ height: "100%", overflowY: "auto", padding: "26px 20px 120px" }}>
        <h2 style={{ margin: "0 0 18px", fontSize: 32, fontWeight: 700, lineHeight: 1, letterSpacing: "-.04em" }}>{tabs[at].title}</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(168px, 45%), 1fr))", gap: 12 }}>
          {Array.from({ length: 16 }, (_, i) => crates[(i + (i >> 2) + at) % 4]).map(([name, color, art], i) => (
            <div key={i} style={{ position: "relative", aspectRatio: 1, padding: 14, borderRadius: 20, background: color }}>
              {name}<svg viewBox="0 0 200 200" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>{art}</svg>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", insetInline: 14, bottom: 22 }}>
        <GlassTabBar items={tabs} value={tab} onChange={setTab} panelId="crates" />
      </div>
    </div>
  );
}
