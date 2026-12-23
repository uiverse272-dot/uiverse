"use client";

/**
 * Flow field. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FlowField background="#0d0b14" colors={["#ff6b6b", "#ffd166"]} seed={3} style={{ minHeight: 480 }} />
 *
 * Particles follow an angle field and leave fading trails, like ink in a current. A new `seed` or new colours start it
 * afresh. `speed={0}` and reduced motion show a finished, still drawing. Colours can be any CSS colour except a `var()`.
 */
import { useEffect, useRef, useState, type ComponentProps } from "react";

export type FlowFieldProps = ComponentProps<"div"> & {
  /** Must be solid: it is also the wash that fades the trails. */
  background?: string;
  /** The inks. */
  colors?: string[];
  /** Another number, another current. */
  seed?: number;
  /** 1 is about one particle for every 260 square pixels, 2600 at most. */
  density?: number;
  speed?: number;
};

const EMBER = ["#ff6b6b", "#ffd166", "#f78c6b", "#ef476f"];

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

export function FlowField({ background = "#0d0b14", colors = EMBER, seed = 7, density = 1, speed = 1, className = "", style, children, ...rest }: FlowFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null), clock = useRef(0);
  const palette = colors.join("|");

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const inks = palette.split("|");
    let W = 0, H = 0, owed = 0, fresh = true, parts: ReturnType<typeof spawn>[] = [];
    const spawn = () => ({ x: Math.random() * W, y: Math.random() * H, life: 60 + Math.random() * 200, ink: Math.floor(Math.random() * inks.length) });
    const angle = (x: number, y: number) =>
      (Math.sin(x * 0.0021 + seed) + Math.sin(y * 0.0027 - seed * 1.3) + Math.sin((x + y) * 0.0013 + seed * 0.7) + Math.sin(Math.hypot(x - W / 2, y - H / 2) * 0.004 - seed)) * Math.PI * 0.6;
    const step = () => {
      ctx.globalAlpha = 0.045;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.75;
      /* one path per ink: a few strokes a frame instead of thousands */
      const paths = inks.map(() => new Path2D());
      for (const p of parts) {
        const a = angle(p.x, p.y), nx = p.x + Math.cos(a) * 1.6, ny = p.y + Math.sin(a) * 1.6;
        paths[p.ink].moveTo(p.x, p.y);
        paths[p.ink].lineTo(nx, ny);
        p.x = nx;
        p.y = ny;
        if (--p.life < 0 || nx < 0 || ny < 0 || nx > W || ny > H) Object.assign(p, spawn());
      }
      paths.forEach((path, i) => { ctx.strokeStyle = inks[i]; ctx.stroke(path); });
    };

    const { stop } = stage(canvas, clock, () => speed, (w, h, dpr) => {
      [W, H] = [w, h];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
      parts = Array.from({ length: Math.min(2600, Math.floor((w * h * density) / 260)) }, spawn);
      fresh = true;
    }, (_, dt, still) => {
      if (still) {
        if (fresh) for (let i = 0; i < 240; i++) step();
        fresh = false;
        return;
      }
      fresh = false;
      for (owed += dt * 60 * speed; owed >= 1; owed--) step();
    });
    return stop;
  }, [palette, background, seed, density, speed]);

  return (
    <div className={`uv-flow ${className}`} style={{ background, ...style }} {...rest}>
      <style href="uv-flow-field" precedence="medium">{css}</style>
      <canvas ref={ref} aria-hidden="true" />
      <div className="uv-flow-in">{children}</div>
    </div>
  );
}

const css = `
.uv-flow { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); isolation: isolate; overflow: hidden; }
.uv-flow > canvas { position: absolute; inset: 0; z-index: -1; display: block; inline-size: 100%; block-size: 100%; }
.uv-flow-in { position: relative; }
.uv-flow-next { position: absolute; inset-inline-end: 20px; inset-block-end: 20px; min-block-size: 44px; padding: 0 18px; border: 0; border-radius: 99px;
  background: #fff; color: #17141f; font: 600 14px ui-sans-serif, system-ui, -apple-system, sans-serif; cursor: pointer; box-shadow: 0 4px 18px #0004; }
.uv-flow-next:focus-visible { outline: 3px solid #4f7cff; outline-offset: 3px; }
`;

const PALETTES: [string, string[]][] = [
  ["#0d0b14", EMBER],
  ["#06141b", ["#2ec4b6", "#cbf3f0", "#5eead4", "#a7f3d0"]],
  ["#120d1f", ["#a78bfa", "#f0abfc", "#818cf8", "#e0e7ff"]],
  ["#f4efe6", ["#1d3557", "#e63946", "#457b9d", "#2a2a2a"]],
];

export default function FlowFieldExample() {
  const [n, setN] = useState(0);
  const [background, colors] = PALETTES[n % PALETTES.length];
  return (
    <FlowField background={background} colors={colors} seed={7 + n * 11} style={{ minHeight: 480 }}>
      <button type="button" className="uv-flow-next" onClick={() => setN(n + 1)}>New current</button>
    </FlowField>
  );
}
