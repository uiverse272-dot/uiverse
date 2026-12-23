"use client";

/**
 * Silk contour field. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SilkField colors={["#52caff", "#b282ff", "#fa8bd8"]} height={65} style={{ minHeight: 480 }}>…</SilkField>
 *
 * A sheet of fine lines that flows and lifts toward the pointer. `speed={0}` holds it still. Colours can be any CSS
 * colour except a `var()`.
 */
import { useEffect, useId, useRef, useState, type ComponentProps } from "react";

export type SilkFieldProps = ComponentProps<"div"> & {
  /** Two or more, spread from left to right. */
  colors?: string[];
  /** How tall the waves are, 0 to 100. */
  height?: number;
  lines?: number;
  speed?: number;
};

const IRIS = ["#52caff", "#b282ff", "#fa8bd8"];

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

export function SilkField({ colors = IRIS, height = 65, lines = 88, speed = 1, className = "", children, ...rest }: SilkFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(0), hand = useRef({ x: 0.53, y: 0.47 });
  const palette = colors.join("|");

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const inks = palette.split("|"), amp = Math.max(0, Math.min(100, height)) / 100, n = Math.max(2, Math.min(200, Math.round(lines)));
    let W = 0, H = 0, to = hand.current;

    const { wake, stop } = stage(canvas, clock, () => speed, (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ink = ctx.createLinearGradient(0, 0, w, 0);
      inks.forEach((c, i) => ink.addColorStop(i / Math.max(1, inks.length - 1), c));
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
    }, (t, dt, still) => {
      const ease = still ? 1 : 1 - Math.pow(0.86, dt * 60), at = hand.current;
      hand.current = { x: at.x + (to.x - at.x) * ease, y: at.y + (to.y - at.y) * ease };
      const { x, y } = hand.current;
      ctx.clearRect(0, 0, W, H);
      for (let j = 0; j < n; j++) {
        const v = j / (n - 1);
        ctx.globalAlpha = 0.28 + 0.6 * Math.sin(v * Math.PI);
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const u = i / 160, d = u - x;
          const wave = Math.sin(u * 7 + v * 4 + t * 0.7) * 0.21 + Math.cos(u * 4 - v * 3 + t * 0.38) * 0.15;
          ctx.lineTo(u * W, H * (0.24 + v * 0.46 + amp * wave + (y - 0.5) * Math.exp(-d * d * 14)));
        }
        ctx.stroke();
      }
    });
    const unfollow = follow(canvas, (p) => { if (p) { to = { x: p.x / W, y: p.y / H }; wake(); } });
    return () => { stop(); unfollow(); };
  }, [palette, height, lines, speed]);

  return (
    <div className={`uv-silk ${className}`} {...rest}>
      <style href="uv-silk-field" precedence="medium">{css}</style>
      <canvas ref={ref} aria-hidden="true" />
      <div className="uv-silk-in">{children}</div>
    </div>
  );
}

const css = `
.uv-silk { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); isolation: isolate; overflow: hidden; background: var(--uv-surface, #080911); color: var(--uv-ink, #f7f5ff); }
.uv-silk > canvas { position: absolute; inset: 0; z-index: -1; display: block; inline-size: 100%; block-size: 100%; }
.uv-silk-in { position: relative; }
.uv-silk-bar { position: absolute; inset-inline: 0; inset-block-end: 7%; box-sizing: border-box; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; inline-size: fit-content;
  max-inline-size: calc(100% - 24px); margin: 0 auto; padding: 10px; border: 1px solid #fff3; border-radius: 36px; background: #151525dd; backdrop-filter: blur(18px); box-shadow: 0 10px 34px #0005; }
.uv-silk-bar button { min-block-size: 40px; padding: 0 15px; border: 0; border-radius: 99px; background: none; color: inherit; font: 14px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif; cursor: pointer; }
.uv-silk-bar button:hover { background: #fff1; }
.uv-silk-bar button[aria-pressed="true"] { background: #f7f5ff; color: #080911; }
.uv-silk-bar input { inline-size: 120px; block-size: 28px; margin: 0 12px; accent-color: #b2a0ff; }
.uv-silk-bar :focus-visible { outline: 3px solid #b2a0ff; outline-offset: 2px; }
.uv-silk-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
`;

const WAYS = { Iris: IRIS, Ember: ["#c32750", "#ff8a36", "#fff195"], Reef: ["#43ffe7", "#31aba9", "#b2ff78"] };

export default function SilkFieldExample() {
  const [way, setWay] = useState<keyof typeof WAYS>("Iris");
  const [height, setHeight] = useState(65);
  const id = useId();
  return (
    <SilkField colors={WAYS[way]} height={height} style={{ minHeight: 480 }}>
      <div className="uv-silk-bar">
        {(Object.keys(WAYS) as (keyof typeof WAYS)[]).map((w) => <button key={w} type="button" aria-pressed={w === way} onClick={() => setWay(w)}>{w}</button>)}
        <label className="uv-silk-sr" htmlFor={id}>Wave height</label>
        <input id={id} type="range" value={height} onChange={(e) => setHeight(+e.target.value)} />
      </div>
    </SilkField>
  );
}
