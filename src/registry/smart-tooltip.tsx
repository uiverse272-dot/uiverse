"use client";

/**
 * Tooltip and popover that find room. Uiverse Originals, MIT: free to use and adapt.
 * React 19, no dependencies.
 *
 *   <Tooltip text="Undo" keys="⌘Z"><button aria-label="Undo">…</button></Tooltip>
 *   <Popover label="View options" trigger={<button>View</button>}>…</Popover>
 *
 * The bubble tries the side you ask for, then its opposite, then the others, slides along the edge
 * to stay in the window, and keeps its arrow on the target. Both use the browser's top layer, so
 * no overflow or z-index can cut them off.
 */
import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";

const css = `
.uv-tip { position: fixed; inset: 0 auto auto 0; box-sizing: border-box; width: max-content; max-width: min(260px, calc(100vw - 20px)); margin: 0; padding: 7px 11px; border: 0; overflow: visible; border-radius: 9px; background: #251a45; color: #fff; font-size: 14px; line-height: 1.42; pointer-events: none; }
.uv-tip::after { content: ""; position: absolute; left: var(--ax); top: var(--ay); width: 11px; height: 11px; margin: -5.5px; border-radius: 2px; background: inherit; transform: rotate(45deg); }
.uv-tip kbd { margin-inline-start: 8px; font: inherit; opacity: .7; }
.uv-tip:popover-open { animation: uv-tip-in .12s; }
@keyframes uv-tip-in { from { opacity: 0; } }
.uv-pop { padding: 14px 16px; background: #faf8ff; color: #251a45; pointer-events: auto; box-shadow: 0 18px 44px -18px #251a45aa; }
@media (prefers-reduced-motion: reduce) { .uv-tip:popover-open { animation: none; } }
`;
const Style = () => <style href="uv-smart-tooltip" precedence="medium">{css}</style>;

export type Side = "top" | "bottom" | "left" | "right";

/** Puts `el` beside `target` and returns the side it used. */
export function place(el: HTMLElement, target: Element, want: Side = "top", gap = 12, pad = 10): Side {
  const t = target.getBoundingClientRect();
  const w = el.offsetWidth, h = el.offsetHeight, W = innerWidth, H = innerHeight;
  const room = { top: t.top - gap - pad - h, bottom: H - t.bottom - gap - pad - h, left: t.left - gap - pad - w, right: W - t.right - gap - pad - w };
  const flip = ({ top: "bottom", bottom: "top", left: "right", right: "left" } as const)[want];
  const side = ([want, flip, "bottom", "top", "right", "left"] as Side[]).find((s) => room[s] >= 0) ?? want;
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, Math.max(a, b)));
  const cx = t.left + t.width / 2, cy = t.top + t.height / 2, upright = side === "top" || side === "bottom";
  const x = upright ? clamp(cx - w / 2, pad, W - w - pad) : side === "left" ? t.left - gap - w : t.right + gap;
  const y = upright ? (side === "top" ? t.top - gap - h : t.bottom + gap) : clamp(cy - h / 2, pad, H - h - pad);
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
  el.style.setProperty("--ax", upright ? `${clamp(cx - x, 16, w - 16)}px` : side === "left" ? "100%" : "0px");
  el.style.setProperty("--ay", upright ? (side === "top" ? "100%" : "0px") : `${clamp(cy - y, 16, h - 16)}px`);
  return side;
}

/** Shows `el` in the top layer and keeps it on its target while anything scrolls or resizes. */
function pin(el: HTMLElement, target: Element, side: Side) {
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
let lastHidden = 0;

type Trigger = ReactElement<{ "aria-describedby"?: string; "aria-expanded"?: boolean; "aria-controls"?: string; onClick?: () => void }>;

export function Tooltip({ text, keys, side = "top", delay = 350, children }: { text: ReactNode; keys?: string; side?: Side; delay?: number; children: Trigger }) {
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const unpin = useRef<() => void>(undefined);

  function hide() {
    clearTimeout(timer.current);
    if (unpin.current) lastHidden = Date.now();
    unpin.current?.();
    unpin.current = undefined;
  }
  function show() {
    hide();
    timer.current = setTimeout(() => { unpin.current = pin(tip.current!, box.current!.firstElementChild!, side); }, Date.now() - lastHidden < 300 ? 0 : delay);
  }
  useEffect(() => () => { clearTimeout(timer.current); unpin.current?.(); }, []);
  return (
    <>
      <Style />
      <span ref={box} style={{ display: "contents" }} onPointerEnter={(e) => e.pointerType === "mouse" && show()} onPointerLeave={hide} onPointerDown={hide} onFocus={show} onBlur={hide} onKeyDown={(e) => e.key === "Escape" && hide()}>
        {cloneElement(children, { "aria-describedby": id })}
      </span>
      <span ref={tip} id={id} role="tooltip" popover="manual" className="uv-tip">{text}{keys ? <kbd>{keys}</kbd> : null}</span>
    </>
  );
}

export function Popover({ trigger, label, side = "bottom", children }: { trigger: Trigger; label: string; side?: Side; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const target = box.current!.firstElementChild as HTMLElement;
    const el = pop.current!;
    const unpin = pin(el, target, side);
    el.querySelector<HTMLElement>("input, button, a[href], select, textarea")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => { if (!el.contains(e.target as Node) && !target.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); target.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => { unpin(); document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", key); };
  }, [open, side]);

  return (
    <>
      <Style />
      <span ref={box} style={{ display: "contents" }}>{cloneElement(trigger, { "aria-expanded": open, "aria-controls": id, onClick: () => setOpen(!open) })}</span>
      <div ref={pop} id={id} role="dialog" aria-label={label} popover="manual" className="uv-tip uv-pop">{children}</div>
    </>
  );
}

const tool = { display: "grid", placeItems: "center", width: 40, height: 40, padding: 0, border: 0, borderRadius: 9, background: "none", color: "inherit", cursor: "pointer" } as const;
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

export default function SmartTooltipExample() {
  const [grid, setGrid] = useState(true);
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 260, padding: 24, borderRadius: 16, background: "#dcd6f0", backgroundImage: grid ? "linear-gradient(#bfb5de66 1px, transparent 1px), linear-gradient(90deg, #bfb5de66 1px, transparent 1px)" : undefined, backgroundSize: "40px 40px", color: "#251a45", font: '14px/1.42 "Gill Sans", "Avenir Next", system-ui, sans-serif' }}>
      <div role="toolbar" aria-label="Editing" style={{ display: "flex", gap: 4, padding: 6, borderRadius: 14, background: "#faf8ff" }}>
        <Tooltip text="Undo" keys="⌘Z"><button type="button" style={tool} aria-label="Undo"><Icon d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" /></button></Tooltip>
        <Tooltip text="Comment" keys="C"><button type="button" style={tool} aria-label="Comment"><Icon d="M4 5h16v11H11l-5 4v-4H4Z" /></button></Tooltip>
        <Tooltip text="Export as PNG or SVG" keys="⌘E"><button type="button" style={tool} aria-label="Export"><Icon d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></button></Tooltip>
        <Popover label="View options" trigger={<button type="button" style={tool} aria-label="View options"><Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0" /></button>}>
          <label style={{ display: "flex", gap: 10 }}><input type="checkbox" checked={grid} onChange={(e) => setGrid(e.target.checked)} /> Show grid</label>
        </Popover>
      </div>
    </div>
  );
}
