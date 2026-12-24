export const TOYS = ["#ffd23f", "#ff5d73", "#3bceac", "#5b8cff", "#f5f5f5"];

export type Pixel = { hx: number; hy: number; x: number; y: number; vx: number; vy: number; c: number };

/** Sizes the canvas to its box and paints every frame, but only while it is on screen and motion is wanted.
    Otherwise it paints one still frame, and another each time `wake` is called. */
export function stage(
  canvas: HTMLCanvasElement,
  clock: { current: number },
  speed: () => number,
  resize: (w: number, h: number, dpr: number) => void,
  paint: (time: number, dt: number, still: boolean) => void,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0,
    last = 0,
    seen = false,
    ready = false;
  const run = (now: number) => {
    const rate = speed(),
      still = calm.matches || !rate;
    const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0;
    if (!still) clock.current += dt * rate;
    if (ready) paint(clock.current, dt, still);
    last = still ? 0 : now;
    raf = !still && seen ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!raf && seen) {
      last = 0;
      raf = requestAnimationFrame(run);
    }
  };
  const box = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(devicePixelRatio || 1, 2);
    ready = w > 0 && h > 0;
    if (!ready) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    resize(w, h, dpr);
    cancelAnimationFrame(raf);
    run(performance.now());
  });
  const view = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    wake();
  });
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
export function follow(
  canvas: HTMLCanvasElement,
  move: (at: { x: number; y: number } | null) => void,
  press?: (at: { x: number; y: number }) => void,
) {
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(),
      x = e.clientX - r.left,
      y = e.clientY - r.top;
    return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
  };
  const onMove = (e: PointerEvent) => move(at(e));
  const onDown = (e: PointerEvent) => {
    const p = at(e);
    if (p) press?.(p);
  };
  const onGone = (e: PointerEvent) => {
    if (e.type !== "pointerup" || e.pointerType !== "mouse") move(null);
  };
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
export function lit(text: string) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d", { willReadFrequently: true })!;
  const font = "900 22px ui-monospace, Menlo, Consolas, monospace",
    h = 26;
  g.font = font;
  const w = (c.width = Math.max(1, Math.ceil(g.measureText(text).width) + 2));
  c.height = h;
  g.font = font;
  g.textBaseline = "top";
  g.fillText(text, 1, 2);
  const d = g.getImageData(0, 0, w, h).data,
    at: [number, number][] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 128) at.push([x, y]);
  return { w, h, at };
}
