export const GLOW = ["#8074ca", "#2d87e1", "#0bd5b3"];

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

export const STEPS = 32;

/** The glow colours as ready steps, so nothing is mixed while drawing. */
export function shades(colors: string[]) {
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
