"use client";

/**
 * Connection beams. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <BeamMap hub={{ id: "api", name: "Your app", icon }} nodes={[{ id: "crm", name: "CRM", icon, side: "in" }, …]} />
 *
 * Shows how things talk to each other: light runs from each source, through the middle and out the other side. Drag a
 * piece (or focus it and use the arrow keys) and its lines follow; press one to switch it off and its traffic stops.
 */
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

export type BeamNode = {
  id: string;
  name: string;
  icon: ReactNode;
  /** `in` feeds the middle, `out` is fed by it. */
  side: "in" | "out";
  color?: string;
  /** Place on the board, 0 to 1 from the start edge and from the top. Left out, a side is spread evenly. */
  x?: number;
  y?: number;
};

export type BeamMapProps = Omit<ComponentProps<"div">, "children" | "onToggle"> & {
  label?: string;
  hub: Pick<BeamNode, "id" | "name" | "icon">;
  nodes: BeamNode[];
  /** Ids that are switched off. Leave it out and the map keeps track itself. */
  off?: string[];
  onToggle?: (id: string, on: boolean) => void;
};

const COLORS = ["#2f7f86", "#e09a12", "#8a4fb0", "#4a5a6a", "#2f9a5a", "#2f5fb0"];
const PACE = [2.6, 1.9, 3.8, 2.3, 2.9, 3.4];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(Math.max(lo, hi), v));

export function BeamMap({ label = "How everything connects", hub, nodes, off, onToggle, className = "", ...rest }: BeamMapProps) {
  const board = useRef<HTMLDivElement>(null), held = useRef<{ id: string; x: number; y: number; far: number } | null>(null), dragged = useRef(false);
  const [size, setSize] = useState({ w: 0, h: 0, rtl: false }), [own, setOwn] = useState<string[]>([]), [moved, setMoved] = useState<Record<string, { x: number; y: number }>>({});
  const dark = off ?? own;

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const box = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight, rtl: getComputedStyle(el).direction === "rtl" }));
    box.observe(el);
    return () => box.disconnect();
  }, []);

  const spot = (n: BeamNode) => {
    const side = nodes.filter((m) => m.side === n.side);
    return moved[n.id] ?? { x: n.x ?? (n.side === "in" ? 0.14 : 0.86), y: n.y ?? (side.indexOf(n) + 0.5) / side.length };
  };
  const middle = moved[hub.id] ?? { x: 0.5, y: 0.5 };
  const feeding = nodes.some((n) => n.side === "in" && !dark.includes(n.id));

  function move(id: string, from: { x: number; y: number }, dx: number, dy: number) {
    if (!size.w) return;
    const mx = Math.min(0.5, 48 / size.w), top = Math.min(0.5, 44 / size.h), low = Math.min(0.5, 62 / size.h);
    setMoved((m) => { const at = m[id] ?? from; return { ...m, [id]: { x: clamp(at.x + dx, mx, 1 - mx), y: clamp(at.y + dy, top, 1 - low) } }; });
  }
  function press(id: string, button: HTMLElement) {
    /* the click that ends a drag is not a press */
    if (dragged.current) { dragged.current = false; return; }
    if (id === hub.id) {
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) button.animate({ scale: [1, 1.08, 1] }, 300);
      return;
    }
    const on = dark.includes(id);
    if (!off) setOwn(on ? own.filter((x) => x !== id) : [...own, id]);
    onToggle?.(id, on);
  }

  const wire = (n: BeamNode) => {
    const px = (p: { x: number; y: number }) => [(size.rtl ? 1 - p.x : p.x) * size.w, p.y * size.h];
    const [a, b] = n.side === "in" ? [px(spot(n)), px(middle)] : [px(middle), px(spot(n))], m = (a[0] + b[0]) / 2;
    return `M${a[0]} ${a[1]}C${m} ${a[1]} ${m} ${b[1]} ${b[0]} ${b[1]}`;
  };
  const piece = (n: Pick<BeamNode, "id" | "name" | "icon">, at: { x: number; y: number }, middleOne: boolean) => (
    <div key={n.id} className="uv-beam-node" data-hub={middleOne || undefined} style={{ insetInlineStart: `${at.x * 100}%`, insetBlockStart: `${at.y * 100}%` }}
      onPointerDown={(e: PointerEvent) => { if (!e.button) { dragged.current = false; held.current = { id: n.id, x: e.clientX, y: e.clientY, far: 0 }; } }}
      onPointerMove={(e: PointerEvent) => {
        const h = held.current;
        if (h?.id !== n.id) return;
        const dx = e.clientX - h.x, dy = e.clientY - h.y, far = h.far + Math.hypot(dx, dy);
        held.current = { id: n.id, x: e.clientX, y: e.clientY, far };
        if (far < 5) return;
        if (!dragged.current) { dragged.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
        move(n.id, at, (size.rtl ? -dx : dx) / size.w, dy / size.h);
      }}
      onPointerUp={() => { held.current = null; if (dragged.current) setTimeout(() => { dragged.current = false; }); }}
      onPointerCancel={() => { held.current = null; dragged.current = false; }}
      onKeyDown={(e: KeyboardEvent) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        move(n.id, at, (size.rtl ? -d[0] : d[0]) * 0.02, d[1] * 0.02);
      }}>
      <button type="button" aria-pressed={middleOne ? undefined : !dark.includes(n.id)} onClick={(e) => press(n.id, e.currentTarget)}>
        {n.icon}
        <span>{n.name}</span>
      </button>
    </div>
  );

  return (
    <div ref={board} role="group" aria-label={label} className={`uv-beam ${className}`} {...rest}>
      <style href="uv-beam-map" precedence="medium">{css}</style>
      <svg className="uv-beam-wires" aria-hidden="true">
        {size.w > 0 && nodes.map((n, i) => (
          <g key={n.id} data-cut={dark.includes(n.id) || (n.side === "out" && !feeding) || undefined}
            style={{ "--_c": n.color ?? COLORS[i % COLORS.length], "--_t": `${PACE[i % PACE.length]}s`, "--_d": `${-i * 0.7}s` } as CSSProperties}>
            <path d={wire(n)} pathLength={100} /><path d={wire(n)} pathLength={100} />
          </g>
        ))}
      </svg>
      {nodes.map((n) => piece(n, spot(n), false))}
      {piece(hub, middle, true)}
    </div>
  );
}

const css = `
.uv-beam, .uv-beam * { box-sizing: border-box; }
.uv-beam { position: relative; container-type: inline-size; block-size: 460px; overflow: hidden; background: var(--uv-surface, #f7e7c6); color: var(--uv-ink, #2b1a12); font: 600 14px/1.25 "Gill Sans", "Avenir Next", "Segoe UI", system-ui, sans-serif; --_bg: var(--uv-surface, #f7e7c6); --_ink: var(--uv-ink, #2b1a12); }
.uv-beam-wires { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.uv-beam-wires path { fill: none; stroke: color-mix(in srgb, var(--_ink) 18%, var(--_bg)); stroke-width: 3; }
.uv-beam-wires path + path { stroke: var(--_c); stroke-width: 4; stroke-linecap: round; stroke-dasharray: 16 100; stroke-dashoffset: 16; animation: uv-beam-run var(--_t) linear var(--_d) infinite; }
@keyframes uv-beam-run { to { stroke-dashoffset: -100; } }
.uv-beam-wires g { transition: opacity .3s; }
.uv-beam-wires g[data-cut] { opacity: .35; }
.uv-beam-wires g[data-cut] path + path { display: none; }
.uv-beam-node { position: absolute; inline-size: 64px; block-size: 64px; margin-block-start: -32px; margin-inline-start: -32px; touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab; }
.uv-beam-node:active { cursor: grabbing; }
.uv-beam-node button { position: relative; display: grid; place-items: center; inline-size: 100%; block-size: 100%; padding: 0; border: 0; border-radius: 20px; background: #fffaf0; color: inherit; font: inherit; box-shadow: 0 0 0 2px var(--_ink), 0 5px 0 var(--_ink); cursor: inherit; transition: background-color .2s, box-shadow .15s, translate .15s; }
.uv-beam-node button > svg { inline-size: 38px; block-size: 38px; }
.uv-beam-node button > span { position: absolute; inset-block-start: calc(100% + 9px); padding: 0 5px; border-radius: 4px; background: var(--_bg); white-space: nowrap; }
.uv-beam-node button:focus-visible { outline: 3px solid var(--_ink); outline-offset: 5px; }
.uv-beam-node button[aria-pressed="false"] { background: color-mix(in srgb, var(--_ink) 12%, var(--_bg)); box-shadow: 0 0 0 2px color-mix(in srgb, var(--_ink) 55%, var(--_bg)); translate: 0 4px; }
.uv-beam-node button[aria-pressed="false"] > svg { filter: grayscale(1); opacity: .6; }
.uv-beam-node[data-hub] { inline-size: 116px; block-size: 116px; margin-block-start: -58px; margin-inline-start: -58px; }
.uv-beam-node[data-hub] button { border-radius: 34px; background: var(--uv-accent, #e2482d); }
.uv-beam-node[data-hub] button > svg { inline-size: 74px; block-size: 74px; }
@container (max-width: 420px) { .uv-beam-node[data-hub] { inline-size: 84px; block-size: 84px; margin-block-start: -42px; margin-inline-start: -42px; } .uv-beam-node[data-hub] button { border-radius: 26px; } .uv-beam-node[data-hub] button > svg { inline-size: 52px; block-size: 52px; } }
.uv-beam-demo { background: #f7e7c6; color: #2b1a12; font: 600 14px/1.25 "Gill Sans", "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-beam-demo h2 { margin: 0; padding: 22px 24px 8px; font: 700 28px/1.05 "Rockwell", "Roboto Slab", Georgia, serif; letter-spacing: -.03em; }
.uv-beam-demo > div:last-child { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 20px; padding: 8px 24px 22px; }
.uv-beam-demo p { margin: 0; color: #6d5647; }
.uv-beam-demo p + p { color: inherit; font-size: 16px; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) {
  .uv-beam-wires path + path { animation: none; stroke-dasharray: none; }
  .uv-beam-wires g, .uv-beam-node button { transition: none; }
}
`;

const pic = (children: ReactNode) => <svg viewBox="0 0 40 40" aria-hidden="true">{children}</svg>;
const HUB = { id: "kitchen", name: "Kitchen", icon: pic(<><path d="M8 17h24l-3 17H11z" fill="#fff3da" /><path d="M5 17h30v4H5z" fill="#2b1a12" /><path d="M14 12q-3-4 0-8M20 12q-3-4 0-8M26 12q-3-4 0-8" fill="none" stroke="#fff3da" strokeWidth="2.5" strokeLinecap="round" /></>) };
const NODES: BeamNode[] = [
  { id: "counter", name: "Counter", side: "in", icon: pic(<><path d="M6 20h28v13H6z" fill="#2f7f86" /><path d="M11 7h18v13H11z" fill="#2b1a12" /><path d="M14 10h12v6H14z" fill="#b8e8c8" /><path d="M10 24h4v3h-4zm7 0h4v3h-4zm7 0h4v3h-4z" fill="#fffaf0" /></>) },
  { id: "app", name: "App", side: "in", icon: pic(<><rect x="11" y="4" width="18" height="32" rx="5" fill="#2b1a12" /><path d="M14 9h12v20H14z" fill="#ffc94a" /><path d="M16 17h8v7h-8zM18 17v-2a2 2 0 0 1 4 0v2" fill="#e2482d" stroke="#e2482d" /></>) },
  { id: "phone", name: "Phone", side: "in", icon: pic(<path d="M8 8c3-3 6-2 8 2l1 4-3 3c2 4 5 7 9 9l3-3 4 1c4 2 5 5 2 8-5 5-13 1-18-4S3 13 8 8z" fill="#8a4fb0" />) },
  { id: "printer", name: "Printer", side: "out", icon: pic(<><path d="M10 4h20v14H10z" fill="#fff" stroke="#2b1a12" strokeWidth="2" /><path d="M5 15h30v14H5z" fill="#4a5a6a" /><path d="M10 24h20v12H10z" fill="#fff" stroke="#2b1a12" strokeWidth="2" /><path d="M14 28h12M14 32h8" stroke="#2b1a12" strokeWidth="2" /></>) },
  { id: "riders", name: "Riders", side: "out", icon: pic(<><circle cx="10" cy="27" r="7" fill="none" stroke="#2b1a12" strokeWidth="3" /><circle cx="31" cy="27" r="7" fill="none" stroke="#2b1a12" strokeWidth="3" /><path d="m10 27 6-12h11l4 12M16 15l6 12h9M26 15l-1-5h5" fill="none" stroke="#e2482d" strokeWidth="3" strokeLinejoin="round" /><path d="M4 6h12v9H4z" fill="#2f9a5a" /></>) },
  { id: "accounts", name: "Accounts", side: "out", icon: pic(<><path d="M7 6h24v28H7z" fill="#2f5fb0" /><path d="M12 6v28" stroke="#fff" strokeWidth="2" /><path d="M17 26l4-6 4 3 4-8" fill="none" stroke="#ffc94a" strokeWidth="3" /></>) },
];
/* sample figures */
const RATE: Record<string, number> = { counter: 14, app: 22, phone: 5 };

export default function BeamMapExample() {
  const [off, setOff] = useState<string[]>([]);
  const orders = Object.entries(RATE).reduce((n, [id, r]) => n + (off.includes(id) ? 0 : r), 0);
  return (
    <div className="uv-beam-demo">
      <h2>One kitchen, every order</h2>
      <BeamMap label="Where orders come from and go" hub={HUB} nodes={NODES} off={off} onToggle={(id, on) => setOff(on ? off.filter((x) => x !== id) : [...off, id])} />
      <div>
        <p>Drag to move. Press to switch off.</p>
        <p aria-live="polite">{orders ? `${orders} orders a minute` : "No orders coming in"}</p>
      </div>
    </div>
  );
}
