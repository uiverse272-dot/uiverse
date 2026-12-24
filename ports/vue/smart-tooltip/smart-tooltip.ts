export type Side = "top" | "bottom" | "left" | "right";

/** Puts `el` beside `target` and returns the side it used. */
export function place(el: HTMLElement, target: Element, want: Side = "top", gap = 12, pad = 10): Side {
  const t = target.getBoundingClientRect();
  const w = el.offsetWidth,
    h = el.offsetHeight,
    W = innerWidth,
    H = innerHeight;
  const room = { top: t.top - gap - pad - h, bottom: H - t.bottom - gap - pad - h, left: t.left - gap - pad - w, right: W - t.right - gap - pad - w };
  const flip = ({ top: "bottom", bottom: "top", left: "right", right: "left" } as const)[want];
  const side = ([want, flip, "bottom", "top", "right", "left"] as Side[]).find((s) => room[s] >= 0) ?? want;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, Math.max(a, b)));
  const cx = t.left + t.width / 2,
    cy = t.top + t.height / 2,
    upright = side === "top" || side === "bottom";
  const x = upright ? clamp(cx - w / 2, pad, W - w - pad) : side === "left" ? t.left - gap - w : t.right + gap;
  const y = upright ? (side === "top" ? t.top - gap - h : t.bottom + gap) : clamp(cy - h / 2, pad, H - h - pad);
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  el.style.setProperty("--ax", upright ? `${clamp(cx - x, 16, w - 16)}px` : side === "left" ? "100%" : "0px");
  el.style.setProperty("--ay", upright ? (side === "top" ? "100%" : "0px") : `${clamp(cy - y, 16, h - 16)}px`);
  return side;
}

/** Shows `el` in the top layer and keeps it on its target while anything scrolls or resizes. */
export function pin(el: HTMLElement, target: Element, side: Side) {
  el.showPopover();
  const move = () => place(el, target, side);
  move();
  addEventListener("scroll", move, { capture: true, passive: true });
  addEventListener("resize", move);
  return () => {
    removeEventListener("scroll", move, { capture: true });
    removeEventListener("resize", move);
    if (el.isConnected && el.matches(":popover-open")) el.hidePopover();
  };
}

/* moving between neighbours skips the wait */
export const hidden = { at: 0 };
