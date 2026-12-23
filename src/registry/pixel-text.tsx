"use client";

/**
 * Pixel text. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <h1><PixelText text="PLAY" /></h1>
 *
 * A word built from square pixels that scatter from the pointer and spring home. Change `text` and the same pixels fly
 * into the new word. Screen readers and search engines get the word itself. Best with up to about eight letters.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type PixelTextProps = Omit<ComponentProps<"span">, "children"> & {
  text: string;
  /** Any CSS colours except a `var()`, dealt out across the pixels. */
  colors?: string[];
  /** Height of the drawing in pixels. The word is scaled to fit inside it. */
  height?: number;
  /** How far the pointer pushes, in pixels. */
  reach?: number;
};

const TOYS = ["#ffd23f", "#ff5d73", "#3bceac", "#5b8cff", "#f5f5f5"];
type Pixel = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; c: number };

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

/** Draws the word small and lists the pixels that are lit. */
function lit(text: string) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true })!;
  const font = "900 22px ui-monospace, Menlo, Consolas, monospace", h = 26;
  g.font = font;
  const w = (c.width = Math.max(1, Math.ceil(g.measureText(text).width) + 2));
  c.height = h;
  g.font = font;
  g.textBaseline = "top";
  g.fillText(text, 1, 2);
  const d = g.getImageData(0, 0, w, h).data, at: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 128) at.push([x, y]);
  return { w, h, at };
}

export function PixelText({ text, colors = TOYS, height = 320, reach = 95, className = "", style, ...rest }: PixelTextProps) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(0), pixels = useRef<Pixel[]>([]);
  const palette = colors.join("|");

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const inks = palette.split("|"), word = lit(text);
    let W = 0, H = 0, S = 4, to: { x: number; y: number } | null = null, owed = 0;

    const { wake, stop } = stage(canvas, clock, () => 1, (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = Math.max(1.5, Math.min((w * 0.9) / word.w, (h * 0.8) / word.h));
      if (S > 5) S = Math.floor(S);
      const ox = (w - word.w * S) / 2, oy = (h - word.h * S) / 2, old = pixels.current;
      pixels.current = word.at.map(([x, y], i) => ({
        hx: ox + x * S, hy: oy + y * S, vx: 0, vy: 0, c: (x + y * 3) % inks.length,
        x: old[i]?.x ?? Math.random() * w, y: old[i]?.y ?? h + 40,
      }));
    }, (_, dt, still) => {
      if (still) for (const p of pixels.current) { p.x = p.hx; p.y = p.hy; p.vx = p.vy = 0; }
      /* the springs are tuned for sixty steps a second, whatever the screen does */
      else for (owed = Math.min(4, owed + dt * 60); owed >= 1; owed--)
        for (const p of pixels.current) {
          if (to) {
            const dx = p.x - to.x, dy = p.y - to.y, d = Math.hypot(dx, dy) || 1;
            if (d < reach) { const push = (1 - (d * d) / (reach * reach)) * 3.2; p.vx += (dx / d) * push; p.vy += (dy / d) * push; }
          }
          p.vx = (p.vx + (p.hx - p.x) * 0.06) * 0.8;
          p.vy = (p.vy + (p.hy - p.y) * 0.06) * 0.8;
          p.x += p.vx;
          p.y += p.vy;
        }
      ctx.clearRect(0, 0, W, H);
      const side = S > 3 ? S - 1 : S * 0.85;
      for (const p of pixels.current) { ctx.fillStyle = inks[p.c]; ctx.fillRect(p.x, p.y, side, side); }
    });
    const unfollow = follow(canvas, (at) => { to = at; wake(); });
    return () => { stop(); unfollow(); };
  }, [text, palette, reach]);

  return (
    <span className={`uv-pxt ${className}`} style={{ blockSize: height, ...style }} {...rest}>
      <style href="uv-pixel-text" precedence="medium">{css}</style>
      <canvas ref={ref} aria-hidden="true" />
      <span className="uv-pxt-sr">{text}</span>
    </span>
  );
}

const css = `
.uv-pxt { position: relative; display: block; inline-size: 100%; overflow: hidden; }
.uv-pxt > canvas { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; }
.uv-pxt-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.uv-pxt-demo { display: grid; justify-items: center; padding-block: 40px 24px; background: #111; }
.uv-pxt-demo h2 { inline-size: 100%; margin: 0; }
.uv-pxt-demo label { display: flex; gap: 10px; align-items: center; color: #a3a3a3; font: 500 12px ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .1em; text-transform: uppercase; }
.uv-pxt-demo input { box-sizing: border-box; inline-size: 160px; block-size: 44px; padding: 0 12px; border: 1px solid #6b6b6b; border-radius: 0; background: #181818; color: #f5f5f5;
  font: 600 16px ui-monospace, "SF Mono", Menlo, monospace; letter-spacing: .1em; text-transform: uppercase; }
.uv-pxt-demo input:focus-visible { outline: 2px solid #ffd23f; outline-offset: 0; border-color: #ffd23f; }
`;

export default function PixelTextExample() {
  const [word, setWord] = useState("PLAY");
  return (
    <div className="uv-pxt-demo">
      <h2><PixelText text={word.toUpperCase()} /></h2>
      <label>Word <input value={word} onChange={(e) => setWord(e.target.value)} maxLength={8} spellCheck={false} /></label>
    </div>
  );
}
