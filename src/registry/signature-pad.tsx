"use client";

/**
 * Signature pad. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SignaturePad onChange={setSvg} />      svg is the signature as an SVG string, or null when empty
 *
 * Sign with a finger, a pen or a mouse. The ink swells and thins with speed and pressure. Anyone
 * who can't draw can type instead. The SVG is cropped to the signature. It is a picture of a name,
 * not proof of who signed: check with a lawyer what your documents need.
 */
import { useRef, useState } from "react";

const css = `
.uv-sign, .uv-sign * { box-sizing: border-box; }
.uv-sign { --_soft: #6e6554; color: #26221a; font-size: 15px; line-height: 1.5; }
.uv-sign-pad { position: relative; aspect-ratio: 560 / 196; border: 1px solid #b9a87e; background: #fffbf1; direction: ltr; }
.uv-sign-pad > svg { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: crosshair; }
.uv-sign-pad::before { content: "×"; position: absolute; left: 20px; bottom: 21.5%; font-size: 22px; line-height: 1; color: var(--_soft); }
.uv-sign-pad::after { content: ""; position: absolute; left: 20px; right: 20px; bottom: 19.4%; border-top: 1px solid var(--_soft); }
.uv-sign-pad > input { position: absolute; z-index: 1; left: 44px; bottom: 20%; width: calc(100% - 64px); height: 1.3em; margin: 0; padding: 0; border: 0; outline: 0; background: none; font: italic clamp(28px, 7vw, 46px)/1.2 "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive; }
.uv-sign-pad:focus-within { outline: 2px solid var(--uv-accent, #96702c); outline-offset: 2px; }
.uv-sign-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; min-height: 40px; margin-top: 10px; }
.uv-sign-tools button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-sign-tools > button { height: 40px; text-decoration: underline; text-underline-offset: 4px; text-decoration-color: #b9a87e; }
.uv-sign-tools > button:hover:not(:disabled) { text-decoration-color: currentColor; }
.uv-sign-tools > button:disabled { opacity: .4; cursor: default; }
.uv-sign-tools > div { display: flex; gap: 8px; margin-inline-start: auto; }
.uv-sign-tools > div button { width: 26px; height: 26px; border-radius: 50%; }
.uv-sign-tools [aria-pressed="true"]:not(:empty), .uv-sign-tools button:focus-visible { outline: 2px solid var(--uv-accent, #96702c); outline-offset: 2px; }
.uv-sign-tools > div [aria-pressed="true"] { outline: 2px solid; outline-offset: 2px; }
`;

type Point = [x: number, y: number, halfWidth: number];
const W = 560, H = 196; /* strokes live in this space, so a signature survives a resize */
const f = (n: number) => Number(n.toFixed(1));

/* one stroke as a filled outline: each point pushes the edge out by its own half-width */
function outline(p: Point[]) {
  if (p.length < 2) return `M${f(p[0][0] - 2)} ${f(p[0][1])}a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z`;
  const left: number[][] = [], right: number[][] = [];
  p.forEach(([x, y, w], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1];
    const r = (w * (i === 0 || i === p.length - 1 ? 0.3 : 1)) / (Math.hypot(dx, dy) || 1);
    left.push([x - dy * r, y + dx * r]);
    right.unshift([x + dy * r, y - dx * r]);
  });
  const curve = (q: number[][]) => q.slice(1).map((c, i) => `Q${f(q[i][0])} ${f(q[i][1])} ${f((q[i][0] + c[0]) / 2)} ${f((q[i][1] + c[1]) / 2)}`).join("");
  return `M${f(left[0][0])} ${f(left[0][1])}${curve(left)}L${f(right[0][0])} ${f(right[0][1])}${curve(right)}Z`;
}
function toSvg(strokes: Point[][], typed: string, ink: string) {
  if (typed) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 90"><text x="6" y="60" fill="${ink}" font-family="Snell Roundhand,Segoe Script,cursive" font-style="italic" font-size="46">${typed.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`;
  if (!strokes.length) return null;
  const xs = strokes.flat().map((p) => p[0]), ys = strokes.flat().map((p) => p[1]), x = Math.min(...xs) - 6, y = Math.min(...ys) - 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[x, y, Math.max(...xs) - x + 6, Math.max(...ys) - y + 6].map(f).join(" ")}"><path fill="${ink}" d="${strokes.map(outline).join("")}"/></svg>`;
}

const defaultInks = [{ name: "Blue", color: "#1c2f6b" }, { name: "Black", color: "#17171a" }, { name: "Burgundy", color: "#5b1f33" }];

export function SignaturePad({ onChange, inks = defaultInks, label = "Signature" }: { onChange: (svg: string | null) => void; inks?: { name: string; color: string }[]; label?: string }) {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [live, setLive] = useState<Point[]>([]);
  const [ink, setInk] = useState(inks[0].color);
  const [typed, setTyped] = useState<string | null>(null); /* null while drawing */
  const pen = useRef({ x: 0, y: 0, w: 0, t: 0, points: [] as Point[] });

  /* every change goes through here, so the parent always has the current picture */
  function set(to: { strokes?: Point[][]; typed?: string | null; ink?: string }) {
    const next = { strokes, typed, ink, ...to };
    setStrokes(next.strokes);
    setTyped(next.typed);
    setInk(next.ink);
    onChange(next.typed === null ? toSvg(next.strokes, "", next.ink) : next.typed.trim() ? toSvg([], next.typed.trim(), next.ink) : null);
  }
  const at = (e: { clientX: number; clientY: number }, el: Element) => { const b = el.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H]; };
  function down(e: React.PointerEvent) {
    if (!e.isPrimary || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = at(e, e.currentTarget);
    pen.current = { x, y, w: 1.8, t: e.timeStamp, points: [[x, y, 1.8]] };
    setLive(pen.current.points);
  }
  function move(e: React.PointerEvent) {
    const p = pen.current;
    if (!p.points.length) return;
    const steps = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const m of steps.length ? steps : [e.nativeEvent]) {
      const [x, y] = at(m, e.currentTarget), d = Math.hypot(x - p.x, y - p.y);
      if (d < 1.6) continue;
      const speed = d / Math.max(1, m.timeStamp - p.t);
      const want = m.pointerType === "pen" ? 0.6 + m.pressure * 3.4 : Math.max(0.7, 3 - speed * 1.5);
      p.w += (want - p.w) * 0.25;
      p.x += (x - p.x) * 0.7;
      p.y += (y - p.y) * 0.7;
      p.t = m.timeStamp;
      p.points.push([p.x, p.y, p.w]);
    }
    setLive([...p.points]);
  }
  function up() {
    const { points } = pen.current;
    if (!points.length) return;
    pen.current.points = [];
    setLive([]);
    set({ strokes: [...strokes, points] });
  }
  const empty = typed === null ? !strokes.length : !typed;
  return (
    <div className="uv-sign">
      <style href="uv-signature-pad" precedence="medium">{css}</style>
      <div className="uv-sign-pad">
        {typed === null ? (
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}. Use Type instead if you can't draw.`} fill={ink} onPointerDown={down} onPointerMove={move} onLostPointerCapture={up}>
            {[...strokes, ...(live.length ? [live] : [])].map((s, i) => <path key={i} d={outline(s)} />)}
          </svg>
        ) : (
          <input aria-label="Type your name" autoComplete="name" maxLength={28} autoFocus value={typed} style={{ color: ink }} onChange={(e) => set({ typed: e.target.value })} />
        )}
      </div>
      <div className="uv-sign-tools">
        <button type="button" disabled={typed !== null || empty} onClick={() => set({ strokes: strokes.slice(0, -1) })}>Undo</button>
        <button type="button" disabled={empty} onClick={() => set(typed === null ? { strokes: [] } : { typed: "" })}>Clear</button>
        <button type="button" onClick={() => set({ typed: typed === null ? "" : null })}>{typed === null ? "Type instead" : "Draw instead"}</button>
        <div role="group" aria-label="Ink">{inks.map((i) => <button key={i.color} type="button" aria-label={`${i.name} ink`} aria-pressed={i.color === ink} style={{ background: i.color, color: i.color }} onClick={() => set({ ink: i.color })} />)}</div>
      </div>
    </div>
  );
}

export default function SignaturePadExample() {
  const [svg, setSvg] = useState<string | null>(null);
  const [signed, setSigned] = useState(false);
  return (
    <div style={{ maxWidth: 640, padding: "clamp(18px, 5vw, 36px)", background: "#f5efe1", color: "#26221a", font: '15px/1.5 "Hoefler Text", Baskerville, Georgia, serif' }}>
      <h2 style={{ margin: 0, fontSize: 27, fontWeight: 400, lineHeight: 1.15 }}>Lease for 9 Chandler&apos;s Row</h2>
      <p style={{ margin: "6px 0 18px", color: "#6e6554" }}>Twelve months from the first of April, with the piano staying where it is.</p>
      {signed ? (
        <img alt="Your signature" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg!)}`} style={{ display: "block", maxWidth: "100%", height: 140 }} />
      ) : <SignaturePad onChange={setSvg} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20 }}>
        <span role="status" style={{ color: "#6e6554" }}>{signed ? "Signed" : svg ? "Looks good" : "Sign above the line"}</span>
        <button type="button" disabled={!svg} onClick={() => { setSigned(!signed); setSvg(signed ? null : svg); }} style={{ height: 48, padding: "0 26px", border: 0, background: "#26221a", color: "#f5efe1", font: "inherit", cursor: "pointer", opacity: svg ? 1 : 0.4 }}>{signed ? "Sign again" : "Sign the lease"}</button>
      </div>
    </div>
  );
}
