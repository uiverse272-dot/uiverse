"use client";

/**
 * Six cursors for the web. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Magnet><button>Pull me</button></Magnet>
 *   <Torch hidden={<p>The key is under the mat</p>}><p>Nothing to see here</p></Torch>
 *   also <Magnifier>, <RibbonTrail>, <CursorLabel> and <StampTrail>
 *
 * Each one is an area; inside it the pointer does something. Take the ones you need, they only share `track`. With
 * `idle` a slow lead moves it while nobody is pointing. Content stays readable and clickable without a pointer.
 */
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type RefObject } from "react";

type AreaProps = ComponentProps<"div"> & {
  /** Move by itself while nobody is pointing at it. */
  idle?: boolean;
};
type Step = { x: number; y: number; vx: number; w: number; h: number; on: boolean };

/** Follows the pointer inside `el`, sixty steps a second on any screen, and only while there is something to do. */
function track(el: HTMLElement, idle: boolean, ease: number, step: (at: Step) => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, last = 0, owed = 0, left = 0, seen = false, t = 0, at: { x: number; y: number } | null = null, x = 0, y = 0, placed = false;
  const lead = (s: number) => ({ x: el.clientWidth * (0.5 + 0.34 * Math.sin(s * 0.9 + 0.6)), y: el.clientHeight * (0.46 + 0.27 * Math.sin(s * 1.53 + 2)) });
  const go = (k: number) => {
    const to = at ?? (idle ? lead(t) : null);
    const ox = x;
    if (to) {
      if (!placed) { x = to.x; y = to.y; placed = true; }
      x += (to.x - x) * k;
      y += (to.y - y) * k;
    }
    step({ x, y, vx: placed ? x - ox : 0, w: el.clientWidth, h: el.clientHeight, on: !!to });
  };
  const run = (now: number) => {
    owed = Math.min(4, owed + (last ? (now - last) / (1000 / 60) : 1));
    last = now;
    for (; owed >= 1; owed--) { t += 1 / 60; left--; go(ease); }
    raf = seen && (at || idle || left > 0) ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (calm.matches) { if (at) go(1); else if (idle) for (t = 0; t < 5; t += 1 / 15) go(1); else step({ x, y, vx: 0, w: el.clientWidth, h: el.clientHeight, on: false }); }
    else if (!raf && seen) { last = 0; raf = requestAnimationFrame(run); }
  };
  const point = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    if (!at && !idle) placed = false;
    at = { x: e.clientX - r.left, y: e.clientY - r.top };
    el.toggleAttribute("data-in", e.pointerType === "mouse");
    wake();
  };
  const gone = (e: PointerEvent) => {
    if (e.type === "pointerup" && e.pointerType === "mouse") return;
    at = null;
    left = 90;
    el.removeAttribute("data-in");
    wake();
  };
  const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; if (seen && idle) wake(); });
  view.observe(el);
  el.addEventListener("pointermove", point);
  el.addEventListener("pointerdown", point);
  for (const type of ["pointerleave", "pointercancel", "pointerup"] as const) el.addEventListener(type, gone);
  return () => {
    cancelAnimationFrame(raf);
    view.disconnect();
    el.removeEventListener("pointermove", point);
    el.removeEventListener("pointerdown", point);
    for (const type of ["pointerleave", "pointercancel", "pointerup"] as const) el.removeEventListener(type, gone);
  };
}

function Area({ box, kind, className = "", children, ...rest }: ComponentProps<"div"> & { box: RefObject<HTMLDivElement | null>; kind: string }) {
  return (
    <div ref={box} className={`uv-cur uv-cur-${kind} ${className}`} {...rest}>
      <style href="uv-cursor-set" precedence="medium">{css}</style>
      {children}
    </div>
  );
}

/** What is inside leans toward the pointer, like a button on a magnet. */
export function Magnet({ idle = false, reach = 130, children, ...rest }: AreaProps & { reach?: number }) {
  const box = useRef<HTMLDivElement>(null), held = useRef<HTMLDivElement>(null), ring = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current, inner = held.current, dot = ring.current;
    if (!el || !inner || !dot) return;
    let px = 0, py = 0;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      const dx = x - w / 2, dy = y - h / 2, near = on ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
      px += (dx * near * 0.5 - px) * 0.2;
      py += (dy * near * 0.5 - py) * 0.2;
      inner.style.transform = `translate(${px}px, ${py}px)`;
      dot.style.opacity = on ? "1" : "0";
      dot.style.transform = `translate(${x}px, ${y}px) scale(${1 + near * 0.9})`;
    });
  }, [idle, reach]);
  return <Area box={box} kind="magnet" {...rest}><div ref={held}>{children}</div><i ref={ring} className="uv-cur-dot" aria-hidden="true" /></Area>;
}

/** Lights up `hidden` in a circle round the pointer. Screen readers get both. */
export function Torch({ idle = false, hidden, radius = 58, children, style, ...rest }: Omit<AreaProps, "hidden"> & { hidden: ReactNode; radius?: number }) {
  const box = useRef<HTMLDivElement>(null), light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, beam = light.current;
    if (!el || !beam) return;
    let r = 0;
    return track(el, idle, 0.5, ({ x, y, on }) => { r += ((on ? radius : 0) - r) * 0.2; beam.style.clipPath = `circle(${r}px at ${x}px ${y}px)`; });
  }, [idle, radius]);
  return <Area box={box} kind="torch" style={style} {...rest}><div>{children}</div><div ref={light}>{hidden}</div></Area>;
}

/** A glass that enlarges what is under it. */
export function Magnifier({ idle = false, zoom = 2.1, size = 118, children, style, ...rest }: AreaProps & { zoom?: number; size?: number }) {
  const box = useRef<HTMLDivElement>(null), glass = useRef<HTMLDivElement>(null), big = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, lens = glass.current, copy = big.current;
    if (!el || !lens || !copy) return;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      lens.style.opacity = on ? "1" : "0";
      lens.style.transform = `translate(${x}px, ${y}px)`;
      copy.style.width = `${w}px`;
      copy.style.height = `${h}px`;
      copy.style.transform = `translate(${size / 2 - x * zoom}px, ${size / 2 - y * zoom}px) scale(${zoom})`;
    });
  }, [idle, zoom, size]);
  return (
    <Area box={box} kind="lens" style={{ "--_s": `${size}px`, ...style } as CSSProperties} {...rest}>
      <div>{children}</div>
      <div ref={glass} className="uv-cur-dot" aria-hidden="true" inert><div ref={big}>{children}</div></div>
    </Area>
  );
}

/** Leaves a turning ribbon behind the pointer. */
export function RibbonTrail({ idle = false, colors = ["#fff0dc", "#ffb39a"], width = 24, children, ...rest }: AreaProps & { colors?: [string, string]; width?: number }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [front, back] = colors;
  useEffect(() => {
    const el = box.current, cv = canvas.current, g = cv?.getContext("2d");
    if (!el || !cv || !g) return;
    const trail: [number, number][] = [];
    let n = 0;
    return track(el, idle, 0.24, ({ x, y, w, h, on }) => {
      const k = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * k), H = Math.round(h * k);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      if (on) trail.push([x, y]);
      if (!on || trail.length > 74) trail.shift();
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      for (let i = 1; i < trail.length; i++) {
        const turn = Math.cos(i * 0.22 - n * 0.07);
        g.strokeStyle = turn > 0 ? front : back;
        g.lineWidth = Math.max(1.5, (width * i * Math.abs(turn)) / trail.length);
        g.beginPath();
        g.moveTo(...trail[i - 1]);
        g.lineTo(...trail[i]);
        g.stroke();
      }
      n++;
    });
  }, [idle, front, back, width]);
  return <Area box={box} kind="ribbon" {...rest}><canvas ref={canvas} aria-hidden="true" />{children}</Area>;
}

/** Carries a label that names the `data-cursor` element under the pointer. */
export function CursorLabel({ idle = false, children, ...rest }: AreaProps) {
  const box = useRef<HTMLDivElement>(null), tag = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current, label = tag.current;
    if (!el || !label) return;
    return track(el, idle, 0.24, ({ x, y, vx, on }) => {
      const r = el.getBoundingClientRect();
      const over = [...el.querySelectorAll<HTMLElement>("[data-cursor]")].find((c) => { const b = c.getBoundingClientRect(), px = x + r.left, py = y + r.top; return px >= b.left && px < b.right && py >= b.top && py < b.bottom; });
      const name = over?.dataset.cursor ?? "";
      if (name && label.textContent !== name) label.textContent = name;
      label.style.opacity = on && name ? "1" : "0";
      label.style.transform = `translate(${x - label.offsetWidth / 2}px, ${y}px) rotate(${Math.max(-14, Math.min(14, vx * 1.4))}deg)`;
    });
  }, [idle]);
  return <Area box={box} kind="label" {...rest}>{children}<b ref={tag} className="uv-cur-dot" aria-hidden="true" /></Area>;
}

/** Prints a shape every few steps and lets the oldest fade. */
export function StampTrail({ idle = false, stamps = STAMPS, every = 48, keep = 9, children, ...rest }: AreaProps & { stamps?: ReactNode[]; every?: number; keep?: number }) {
  const box = useRef<HTMLDivElement>(null), [prints, setPrints] = useState<{ n: number; x: number; y: number }[]>([]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let px = -999, py = -999, n = 0;
    return track(el, idle, 0.5, ({ x, y, on }) => {
      if (!on || Math.hypot(x - px, y - py) < every) return;
      px = x;
      py = y;
      const print = { n: n++, x, y };
      /* one more than we keep stays a moment, on its way out */
      setPrints((all) => [...all.slice(-keep), print]);
    });
  }, [idle, every, keep]);
  return (
    <Area box={box} kind="stamp" {...rest}>
      {children}
      {prints.map((p, i) => {
        const turn = ((p.n * 47) % 60) - 30;
        return <span key={p.n} aria-hidden="true" data-bye={i < prints.length - keep || undefined} style={{ left: p.x, top: p.y, "--_a": `${turn}deg` } as CSSProperties}>{stamps[p.n % stamps.length]}</span>;
      })}
    </Area>
  );
}

const css = `
.uv-cur, .uv-cur * { box-sizing: border-box; }
.uv-cur { position: relative; overflow: hidden; touch-action: pan-y; }
.uv-cur[data-in], .uv-cur[data-in] * { cursor: none; }
.uv-cur-dot { position: absolute; left: 0; top: 0; z-index: 2; opacity: 0; pointer-events: none; will-change: transform; transition: opacity .2s; }
.uv-cur-magnet { display: grid; place-items: center; }
.uv-cur-magnet > .uv-cur-dot { inline-size: 34px; block-size: 34px; margin: -17px; border: 3px solid; border-radius: 50%; }
.uv-cur-torch > div { block-size: 100%; }
.uv-cur-torch > div + div { position: absolute; inset: 0; clip-path: circle(0); }
.uv-cur-lens > div { block-size: 100%; }
.uv-cur-lens > .uv-cur-dot { inline-size: var(--_s); block-size: var(--_s); margin: calc(var(--_s) / -2); border-radius: 50%; overflow: hidden; background: inherit; box-shadow: 0 0 0 5px var(--uv-accent, #7a3b1e), 0 12px 24px #3a1c0e55; }
.uv-cur-lens > .uv-cur-dot > div { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.uv-cur-ribbon > canvas { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; }
.uv-cur-label > .uv-cur-dot { margin-block-start: -19px; padding: 9px 15px; border-radius: 99px; background: var(--uv-accent, #1a1512); color: var(--uv-on, #fff6e6); font-size: 15px; white-space: nowrap; }
.uv-cur-stamp > span[data-bye] { opacity: 0; scale: .4; }
.uv-cur-stamp > span[aria-hidden] { position: absolute; inline-size: 54px; block-size: 54px; margin: -27px; transform: rotate(var(--_a)); pointer-events: none; animation: uv-cur-print .5s cubic-bezier(.3, 1.7, .5, 1); transition: opacity .5s, scale .5s; }
.uv-cur-stamp > span > svg { display: block; inline-size: 100%; block-size: 100%; }
@keyframes uv-cur-print { from { transform: rotate(calc(var(--_a) - 90deg)) scale(0); } }
@media (prefers-reduced-motion: reduce) { .uv-cur-dot, .uv-cur-stamp > span[aria-hidden] { transition: none; animation: none; } }
.uv-cur-demo { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); grid-auto-rows: 240px; font: 600 17px/1.25 "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-cur-demo h3 { position: absolute; inset-inline-start: 16px; inset-block-end: 13px; z-index: 1; margin: 0; font-size: 16px; font-weight: 600; pointer-events: none; }
.uv-cur-demo button { min-inline-size: 116px; block-size: 52px; border: 0; border-radius: 99px; background: #1d1a14; color: #ffd24a; font: inherit; }
.uv-cur-demo button:focus-visible { outline: 3px solid #1d1a14; outline-offset: 4px; }
.uv-cur-big { display: grid; place-items: center; block-size: 100%; margin: 0; padding: 0 14px 20px; text-align: center; font: 800 32px/1 "Rockwell", "Roboto Slab", serif; letter-spacing: -.04em; }
.uv-cur-page { margin: 0; padding: 18px 18px 0; font: 14px/1.45 "Iowan Old Style", Palatino, Georgia, serif; }
.uv-cur-art { display: grid; grid-template-columns: 1fr 1fr 1fr; block-size: 100%; }
`;

const pic = (children: ReactNode) => <svg viewBox="0 0 54 54">{children}</svg>;
const STAMPS = [
  pic(<path d="M27 5l6 15 16 1-12 10 4 16-14-9-14 9 4-16L5 21l16-1z" fill="#e2472f" />),
  pic(<><circle cx="27" cy="27" r="19" fill="#ffd24a" /><circle cx="20" cy="23" r="3" fill="#1b2f45" /><circle cx="34" cy="23" r="3" fill="#1b2f45" /><path d="M18 32q9 9 18 0" fill="none" stroke="#1b2f45" strokeWidth="3" strokeLinecap="round" /></>),
  pic(<path d="M27 47C4 31 8 11 20 11c5 0 7 5 7 5s2-5 7-5c12 0 16 20-7 36z" fill="#b23a78" />),
  pic(<><path d="M27 6c14 0 20 9 20 20H7C7 15 13 6 27 6zM22 26h10l-2 20h-6z" fill="#2f6f5e" /><circle cx="20" cy="17" r="3" fill="#fff" /><circle cx="33" cy="15" r="4" fill="#fff" /></>),
];

export default function CursorSetExample() {
  const [got, setGot] = useState(0);
  return (
    <div className="uv-cur-demo">
      <div style={{ position: "relative", color: "#1d1a14" }}>
        <Magnet idle style={{ blockSize: "100%", background: "#ffd24a" }}><button type="button" onClick={() => setGot(got + 1)}>{got ? `Got me ×${got}` : "Pull me"}</button></Magnet>
        <h3>Magnet</h3>
      </div>
      <Torch idle style={{ background: "#16203a", color: "#8fa3d8" }} hidden={<p className="uv-cur-big" style={{ background: "#ffdf8c", color: "#16203a" }}>The key is under the mat</p>}><p className="uv-cur-big">Nothing to see here</p><h3>Torch</h3></Torch>
      <Magnifier idle style={{ background: "#f4e6cd", color: "#4a2a18" }}><p className="uv-cur-page">The parcel arrived at noon, addressed in green ink to a person who had not lived here for eleven years. Inside was a door handle, a pressed fern, and a note that said only: you were right about the stairs.</p><h3>Magnifier</h3></Magnifier>
      <RibbonTrail idle style={{ background: "#c93a24", color: "#fff0dc" }}><h3>Ribbon</h3></RibbonTrail>
      <CursorLabel idle style={{ color: "#fff6e6" }}>
        <div className="uv-cur-art"><i data-cursor="Fern" style={{ background: "#2f6f5e" }} /><i data-cursor="Honey" style={{ background: "#c9853b" }} /><i data-cursor="Beetroot" style={{ background: "#7d3650" }} /></div>
        <h3>Label</h3>
      </CursorLabel>
      <StampTrail idle style={{ background: "#bfd8ee", color: "#1b2f45" }}><h3>Stamp</h3></StampTrail>
    </div>
  );
}
