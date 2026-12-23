"use client";

/**
 * ASCII field. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <AsciiField style={{ minHeight: 480 }}><h1>Your headline</h1></AsciiField>
 *
 * Layered waves drawn in characters; the pointer pushes a bright wake through them. Give it a height, or let your
 * content set one. `speed={0}` holds it still. Colours can be any CSS colour except a `var()`.
 */
import { useEffect, useRef, type ComponentProps } from "react";

export type AsciiFieldProps = ComponentProps<"div"> & {
  /** From the faintest character to the brightest. */
  colors?: string[];
  /** The colour near the pointer. */
  wake?: string;
  /** Characters from empty to full. The first is never drawn. */
  characters?: string;
  /** Line height of one character, in pixels. */
  cell?: number;
  /** How far the wake reaches, in pixels. */
  reach?: number;
  speed?: number;
};

const WARM = ["#82561700", "#825617", "#c98a35", "#f1dcbf"];

/** Sizes the canvas to its box and paints every frame, but only while it is on screen and motion is wanted.
    Otherwise it paints one still frame, and another each time `wake` is called. */
function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, last = 0, seen = false, ready = false;
  const run = (now: number) => {
    const rate = speed(), still = calm.matches || !rate;
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
    if (!still) clock.current += dt * rate;
    if (ready) paint(clock.current, dt, still);
    last = still ? 0 : now;
    raf = !still && seen ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) { last = 0; raf = requestAnimationFrame(run); }
  };
  const box = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    ready = w > 0 && h > 0;
    if (!ready) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    resize(w, h, dpr);
    cancelAnimationFrame(raf);
    run(performance.now());
  });
  const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
  box.observe(canvas);
  view.observe(canvas);
  calm.addEventListener("change", wake);
  return {
    wake,
    stop() {
      cancelAnimationFrame(raf);
      box.disconnect();
      view.disconnect();
      calm.removeEventListener("change", wake);
    },
  };
}

/** Follows the pointer in the canvas's own coordinates, `null` when it is somewhere else. Listens on the window, so it
    works under your content and behind the page. */
function follow(canvas: HTMLCanvasElement, move: (at: { x: number; y: number } | null) => void, press?: (at: { x: number; y: number }) => void) {
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
  };
  const onMove = (e: PointerEvent) => move(at(e));
  const onDown = (e: PointerEvent) => { const p = at(e); if (p) press?.(p); };
  const onGone = (e: PointerEvent) => { if (e.type !== "pointerup" || e.pointerType !== "mouse") move(null); };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onGone);
  window.addEventListener("pointercancel", onGone);
  document.documentElement.addEventListener("pointerleave", onGone);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onGone);
    window.removeEventListener("pointercancel", onGone);
    document.documentElement.removeEventListener("pointerleave", onGone);
  };
}

const LEVELS = 24, WAKES = 8;
/** Every mix of brightness and wake as a ready colour, so nothing is parsed while drawing. */
function shades(colors: string[], wake: string) {
  const c = document.createElement("canvas");
  c.width = LEVELS;
  c.height = WAKES;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const ramp = g.createLinearGradient(0, 0, LEVELS, 0);
  colors.forEach((color, i) => ramp.addColorStop(i / Math.max(1, colors.length - 1), color));
  g.fillStyle = ramp;
  g.fillRect(0, 0, LEVELS, WAKES);
  g.fillStyle = wake;
  for (let y = 0; y < WAKES; y++) { g.globalAlpha = y / (WAKES - 1); g.fillRect(0, y, LEVELS, 1); }
  const d = g.getImageData(0, 0, LEVELS, WAKES).data;
  return Array.from({ length: LEVELS * WAKES }, (_, i) => `rgb(${d[i * 4]} ${d[i * 4 + 1]} ${d[i * 4 + 2]} / ${d[i * 4 + 3] / 255})`);
}

export function AsciiField({ colors = WARM, wake = "#e3ddd0", characters = " .·:-=+*#%@", cell = 14, reach = 140, speed = 1, className = "", children, ...rest }: AsciiFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(0);
  const palette = colors.join("|");

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ink = shades(palette.split("|"), wake), ramp = [...characters], cw = cell * 0.62;
    let cols = 0, rows = 0, W = 0, H = 0, to: { x: number; y: number } | null = null, x0 = -1e3, y0 = -1e3, heat = 0;

    const { wake: redraw, stop } = stage(canvas, clock, () => speed, (w, h, dpr) => {
      [W, H] = [w, h];
      cols = Math.ceil(w / cw);
      rows = Math.ceil(h / cell);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${cell}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
    }, (time, dt, still) => {
      const t = time * 0.35, ease = still ? 1 : 1 - Math.pow(0.88, dt * 60);
      if (to) {
        /* a wake that has died away starts where the pointer is, instead of flying in from its old place */
        if (heat < 0.02) { x0 = to.x; y0 = to.y; }
        x0 += (to.x - x0) * ease;
        y0 += (to.y - y0) * ease;
      }
      heat += ((to ? 1 : 0) - heat) * ease;
      ctx.clearRect(0, 0, W, H);
      for (let y = 0; y < rows; y++) {
        const v = y / rows;
        for (let x = 0; x < cols; x++) {
          const u = x / cols;
          let n = Math.sin(u * 7 + t * 3 + Math.sin(v * 5 + t)) + Math.sin(v * 9 - t * 2 + Math.cos(u * 4 - t * 1.3)) + Math.sin((u + v) * 5 + t * 1.7);
          n = (n + 3) / 6;
          const near = Math.max(0, 1 - Math.hypot(x * cw - x0, y * cell - y0) / reach) * heat;
          n = Math.min(1, n * n * 1.2 + near * 0.9);
          const step = Math.floor(n * (ramp.length - 1));
          if (!step) continue;
          ctx.fillStyle = ink[Math.round(near * (WAKES - 1)) * LEVELS + Math.round(n * (LEVELS - 1))];
          ctx.fillText(ramp[step], x * cw, y * cell);
        }
      }
    });
    const unfollow = follow(canvas, (at) => { to = at; redraw(); });
    return () => { stop(); unfollow(); };
  }, [palette, wake, characters, cell, reach, speed]);

  return (
    <div className={`uv-asf ${className}`} {...rest}>
      <style href="uv-ascii-field" precedence="medium">{css}</style>
      <canvas ref={ref} aria-hidden="true" />
      <div className="uv-asf-in">{children}</div>
    </div>
  );
}

const css = `
.uv-asf { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); isolation: isolate; overflow: hidden; background: var(--uv-surface, #0a0907); color: var(--uv-ink, #f5e9d4); }
.uv-asf > canvas { position: absolute; inset: 0; z-index: -1; display: block; inline-size: 100%; block-size: 100%; }
.uv-asf-in { position: relative; }
.uv-asf-label { position: absolute; inset-inline-start: 24px; inset-block-end: 22px; margin: 0; padding: 6px 10px; border: 1px solid #3a3226;
  background: #0a0907; font: 600 13px ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .18em; text-transform: uppercase; }
`;

export default function AsciiFieldExample() {
  return <AsciiField style={{ minHeight: 480 }}><p className="uv-asf-label">Field / 01</p></AsciiField>;
}
