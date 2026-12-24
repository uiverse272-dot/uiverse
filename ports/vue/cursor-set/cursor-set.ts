export type Step = { x: number; y: number; vx: number; w: number; h: number; on: boolean };

/** Follows the pointer inside `el`, sixty steps a second on any screen, and only while there is something to do. */
export function track(el: HTMLElement, idle: boolean, ease: number, step: (at: Step) => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0,
    last = 0,
    owed = 0,
    left = 0,
    seen = false,
    t = 0,
    at: { x: number; y: number } | null = null,
    x = 0,
    y = 0,
    placed = false;
  const lead = (s: number) => ({
    x: el.clientWidth * (0.5 + 0.34 * Math.sin(s * 0.9 + 0.6)),
    y: el.clientHeight * (0.46 + 0.27 * Math.sin(s * 1.53 + 2)),
  });
  const go = (k: number) => {
    const to = at ?? (idle ? lead(t) : null);
    const ox = x;
    if (to) {
      if (!placed) {
        x = to.x;
        y = to.y;
        placed = true;
      }
      x += (to.x - x) * k;
      y += (to.y - y) * k;
    }
    step({ x, y, vx: placed ? x - ox : 0, w: el.clientWidth, h: el.clientHeight, on: !!to });
  };
  const run = (now: number) => {
    owed = Math.min(4, owed + (last ? (now - last) / (1000 / 60) : 1));
    last = now;
    for (; owed >= 1; owed--) {
      t += 1 / 60;
      left--;
      go(ease);
    }
    raf = seen && (at || idle || left > 0) ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (calm.matches) {
      if (at) go(1);
      else if (idle) for (t = 0; t < 5; t += 1 / 15) go(1);
      else step({ x, y, vx: 0, w: el.clientWidth, h: el.clientHeight, on: false });
    } else if (!raf && seen) {
      last = 0;
      raf = requestAnimationFrame(run);
    }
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
  const view = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen && idle) wake();
  });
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
