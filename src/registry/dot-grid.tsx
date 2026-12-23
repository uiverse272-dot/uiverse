"use client";

/**
 * Magnetic dot grid. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DotGrid style={{ minHeight: 480 }}><h1>Your headline</h1></DotGrid>
 *
 * Dots lean toward the pointer and light up near it; a click sends a ripple across. With no pointer a slow idle point
 * keeps it breathing. `speed={0}` holds it still. Colours can be any CSS colour except a `var()`.
 */
import { useEffect, useRef, type ComponentProps } from "react";

export type DotGridProps = ComponentProps<"div"> & {
  /** A dot at rest. */
  color?: string;
  /** From just touched to right under the pointer. */
  glow?: string[];
  /** Space between dots, in pixels. */
  gap?: number;
  /** Radius of a dot at rest. */
  size?: number;
  /** How far the pull reaches, in pixels. */
  reach?: number;
  /** Set to false for no ripple on a click. */
  ripple?: boolean;
  speed?: number;
};

const GLOW = ["#8074ca", "#2d87e1", "#0bd5b3"];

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

const STEPS = 32;
/** The glow colours as ready steps, so nothing is mixed while drawing. */
function shades(colors: string[]) {
  const c = document.createElement("canvas");
  c.width = STEPS;
  c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const ramp = g.createLinearGradient(0, 0, STEPS, 0);
  colors.forEach((color, i) => ramp.addColorStop(i / Math.max(1, colors.length - 1), color));
  g.fillStyle = ramp;
  g.fillRect(0, 0, STEPS, 1);
  const d = g.getImageData(0, 0, STEPS, 1).data;
  return Array.from({ length: STEPS }, (_, i) => `rgb(${d[i * 4]} ${d[i * 4 + 1]} ${d[i * 4 + 2]} / ${d[i * 4 + 3] / 255})`);
}

export function DotGrid({ color = "#c9c9c2", glow = GLOW, gap = 26, size = 1.6, reach = 180, ripple = true, speed = 1, className = "", children, ...rest }: DotGridProps) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(0);
  const palette = glow.join("|");

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ink = shades(palette.split("|")), space = Math.max(6, gap);
    let dots: { x: number; y: number; px: number; py: number }[] = [], ripples: { x: number; y: number; t: number }[] = [];
    let W = 0, H = 0, to: { x: number; y: number } | null = null;

    const { wake, stop } = stage(canvas, clock, () => speed, (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = (h % space) / 2 + space / 2; y < h; y += space)
        for (let x = (w % space) / 2 + space / 2; x < w; x += space) dots.push({ x, y, px: x, py: y });
    }, (t, dt, still) => {
      const ease = still ? 1 : 1 - Math.pow(0.8, dt * 60);
      const tx = to ? to.x : W / 2 + Math.sin(t * 0.7) * W * 0.28, ty = to ? to.y : H / 2 + Math.sin(t * 1.4) * H * 0.18;
      ripples = still ? [] : ripples.filter((r) => t - r.t < 1.6);
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        const dx = tx - d.x, dy = ty - d.y, pull = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        let ox = dx * pull * 0.28, oy = dy * pull * 0.28, lit = pull;
        for (const r of ripples) {
          const age = t - r.t, far = Math.hypot(d.x - r.x, d.y - r.y) || 1;
          const band = Math.max(0, 1 - Math.abs(far - age * 520) / 50) * (1 - age / 1.6);
          if (!band) continue;
          ox += ((d.x - r.x) / far) * band * 14;
          oy += ((d.y - r.y) / far) * band * 14;
          lit = Math.max(lit, band);
        }
        d.px += (d.x + ox - d.px) * ease;
        d.py += (d.y + oy - d.py) * ease;
        ctx.fillStyle = lit > 0.02 ? ink[Math.round(lit * (STEPS - 1))] : color;
        ctx.beginPath();
        ctx.arc(d.px, d.py, size + lit * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    const unfollow = follow(canvas, (at) => { to = at; wake(); }, ripple ? (at) => { ripples.push({ ...at, t: clock.current }); } : undefined);
    return () => { stop(); unfollow(); };
  }, [palette, color, gap, size, reach, ripple, speed]);

  return (
    <div className={`uv-dots ${className}`} {...rest}>
      <style href="uv-dot-grid" precedence="medium">{css}</style>
      <canvas ref={ref} aria-hidden="true" />
      <div className="uv-dots-in">{children}</div>
    </div>
  );
}

const css = `
.uv-dots { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); isolation: isolate; overflow: hidden; background: var(--uv-surface, #f7f7f5); color: var(--uv-ink, #1d1d1b); }
.uv-dots > canvas { position: absolute; inset: 0; z-index: -1; display: block; inline-size: 100%; block-size: 100%; }
.uv-dots-in { position: relative; }
.uv-dots-hint { position: absolute; inset-inline: 0; inset-block-end: 28px; margin: 0; text-align: center; color: #6b6b64;
  font: 500 13px ui-sans-serif, system-ui, -apple-system, sans-serif; }
`;

export default function DotGridExample() {
  return <DotGrid style={{ minHeight: 480 }}><p className="uv-dots-hint">Move to attract · click to ripple</p></DotGrid>;
}
