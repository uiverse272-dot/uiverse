"use client";

/**
 * Marquees that can be stopped. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Marquee label="Our customers" speed={-46}>{logos}</Marquee>
 *
 * An endless row that loops without a jump at any width. Drag or throw it either way; it slows under the pointer, waits
 * while something in it has keyboard focus, and has the pause button accessibility rules ask for. For several rows with
 * one button, control `paused` yourself. With reduced motion it starts paused.
 */
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type CSSProperties, type ReactNode } from "react";

export type MarqueeProps = Omit<ComponentProps<"div">, "children"> & {
  label: string;
  /** Pixels a second. Below zero it runs to the left, above to the right. */
  speed?: number;
  /** Space between items, in pixels. */
  gap?: number;
  /** Lean into the movement when thrown. */
  lean?: boolean;
  /** Set it to control the movement yourself; the built-in button then goes away. */
  paused?: boolean;
  children: ReactNode;
};

const CALM = "(prefers-reduced-motion: reduce)";
/** True when the visitor asked for less motion. False on the server. */
export function useCalm() {
  return useSyncExternalStore((change) => {
    const q = matchMedia(CALM);
    q.addEventListener("change", change);
    return () => q.removeEventListener("change", change);
  }, () => matchMedia(CALM).matches, () => false);
}

export function Marquee({ label, speed = -46, gap = 0, lean = false, paused, className = "", style, children, ...rest }: MarqueeProps) {
  const row = useRef<HTMLDivElement>(null), belt = useRef<HTMLDivElement>(null), stopped = useRef(false), nudge = useRef<() => void>(undefined);
  const [copies, setCopies] = useState(2), [choice, setChoice] = useState<boolean>();
  const calm = useCalm(), still = paused ?? choice ?? calm;

  useEffect(() => { stopped.current = still; nudge.current?.(); }, [still]);

  /* the copies are for the eye only: they can be clicked, but Tab goes through the first set alone */
  useEffect(() => {
    row.current?.querySelectorAll<HTMLElement>('[aria-hidden="true"] :is(a, button, input, select, textarea, [tabindex])').forEach((el) => { el.tabIndex = -1; });
  });

  useEffect(() => {
    const el = row.current, strip = belt.current, first = strip?.firstElementChild as HTMLElement | null;
    if (!el || !strip || !first) return;
    let raf = 0, last = 0, seen = false, width = 1, x = 0, extra = 0, ease = stopped.current ? 0 : 1, over = false, focused = false;
    let held: { id: number; x: number; t: number; far: number } | null = null;
    const less = matchMedia(CALM);

    const place = () => {
      const at = ((x % width) + width) % width, rtl = getComputedStyle(el).direction === "rtl";
      const tilt = lean && !less.matches ? Math.max(-22, Math.min(22, -extra / 60)) : 0;
      strip.style.transform = `translateX(${rtl ? at : at - width}px) skewX(${tilt}deg)`;
    };
    const run = (now: number) => {
      const dt = last ? Math.min(0.05, Math.max(0, now - last) / 1000) : 0, want = stopped.current || held || focused ? 0 : over ? 0.3 : 1;
      last = now;
      ease += (want - ease) * (1 - Math.pow(0.92, dt * 60));
      if (!held) { x += (speed * ease + extra) * dt; extra *= Math.pow(0.965, dt * 60); }
      place();
      const moving = held || want || ease > 0.002 || Math.abs(extra) > 1;
      raf = seen && moving ? requestAnimationFrame(run) : 0;
    };
    const wake = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(run); } };
    nudge.current = wake;

    const box = new ResizeObserver(() => {
      width = Math.max(1, first.offsetWidth);
      setCopies(Math.min(40, Math.ceil((el.clientWidth * 1.3) / width) + 1));
      place();
    });
    box.observe(el);
    box.observe(first);
    const view = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); });
    view.observe(el);

    const events: Partial<{ [K in keyof HTMLElementEventMap]: (e: HTMLElementEventMap[K]) => void }> = {
      pointerenter: (e) => { over = e.pointerType === "mouse"; },
      pointerleave: () => { over = false; },
      pointerdown: (e) => { if (e.button) return; held = { id: e.pointerId, x: e.clientX, t: e.timeStamp, far: 0 }; extra = 0; wake(); },
      pointermove: (e) => {
        if (held?.id !== e.pointerId) return;
        const d = e.clientX - held.x, dt = Math.max(8, e.timeStamp - held.t), far = held.far + Math.abs(d);
        /* capture only once it is a drag, so a click still reaches a link */
        if (held.far <= 4 && far > 4) el.setPointerCapture(e.pointerId);
        x += d;
        extra = extra * 0.6 + (d / dt) * 400;
        held = { id: held.id, x: e.clientX, t: e.timeStamp, far };
      },
      pointerup: (e) => { if (held && (less.matches || e.timeStamp - held.t > 90)) extra = 0; held = null; wake(); },
      pointercancel: () => { held = null; wake(); },
      dragstart: (e) => e.preventDefault(),
      focusin: (e) => {
        const target = e.target as HTMLElement;
        if (!target.matches(":focus-visible")) return;
        focused = true;
        const a = target.getBoundingClientRect(), b = el.getBoundingClientRect(), set = first.getBoundingClientRect();
        /* bring it into the row if the loop has carried it out of sight; the first set never starts later than the row */
        if (a.left < b.left || a.right > b.right) {
          x = getComputedStyle(el).direction === "rtl" ? Math.max(0, set.right - a.right - 24) : width + Math.min(-0.01, set.left - a.left + 24);
          extra = 0;
          place();
        }
        wake();
      },
      focusout: () => { focused = false; wake(); },
    };
    for (const [type, on] of Object.entries(events)) el.addEventListener(type, on as EventListener);
    return () => {
      nudge.current = undefined;
      cancelAnimationFrame(raf);
      box.disconnect();
      view.disconnect();
      for (const [type, on] of Object.entries(events)) el.removeEventListener(type, on as EventListener);
    };
  }, [speed, lean]);

  return (
    <section aria-label={label} className="uv-marq">
      <style href="uv-marquee-set" precedence="medium">{css}</style>
      <div ref={row} className={`uv-marq-row ${className}`} style={{ "--_gap": `${gap}px`, ...style } as CSSProperties} {...rest}>
        <div ref={belt} className="uv-marq-belt">
          {Array.from({ length: copies }, (_, i) => <div key={i} className="uv-marq-one" aria-hidden={i > 0 || undefined}>{children}</div>)}
        </div>
      </div>
      {paused === undefined && <MarqueeButton paused={still} onChange={setChoice} />}
    </section>
  );
}

/** The pause button on its own, for several rows at once. */
export function MarqueeButton({ paused, onChange, className = "", ...rest }: Omit<ComponentProps<"button">, "onChange" | "children"> & { paused: boolean; onChange: (paused: boolean) => void }) {
  return (
    <button type="button" className={`uv-marq-stop ${className}`} aria-label={paused ? "Start movement" : "Pause movement"} onClick={() => onChange(!paused)} {...rest}>
      <svg viewBox="0 0 18 18" aria-hidden="true"><path d={paused ? "M4 2l12 7-12 7z" : "M3 2h4v14H3zM11 2h4v14h-4z"} /></svg>
    </button>
  );
}

const css = `
.uv-marq { position: relative; min-inline-size: 0; }
.uv-marq-row { overflow: hidden; overflow: clip; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.uv-marq-row:active { cursor: grabbing; }
.uv-marq-belt { display: flex; align-items: center; inline-size: max-content; will-change: transform; }
.uv-marq-one { flex: none; display: flex; align-items: center; gap: var(--_gap); padding-inline-end: var(--_gap); }
.uv-marq-stop { position: absolute; inset-inline-end: 14px; inset-block-end: 14px; display: grid; place-items: center; inline-size: 44px; block-size: 44px; padding: 0; border: 0; border-radius: 50%; background: var(--uv-accent, #ff6a3d); color: var(--uv-on, #2a0f06); box-shadow: 0 4px 14px #0005; cursor: pointer; }
.uv-marq-stop:focus-visible { outline: 3px solid #fff; box-shadow: 0 0 0 6px #17352b; }
.uv-marq-stop svg { inline-size: 18px; block-size: 18px; fill: currentColor; }
.uv-marq-demo { position: relative; background: #e9efe2; color: #17352b; font: 17px/1.35 "Avenir Next", "Segoe UI", system-ui, sans-serif; container-type: inline-size; }
.uv-marq-demo * { box-sizing: border-box; }
.uv-marq-marks { padding-block: 52px; }
.uv-marq-marks a { padding: 6px; margin: -6px; display: flex; align-items: center; gap: 11px; color: inherit; font-size: 25px; font-weight: 700; letter-spacing: -.03em; text-decoration: none; white-space: nowrap; }
.uv-marq-marks a:focus-visible { outline: 3px solid; outline-offset: -3px; border-radius: 4px; }
.uv-marq-marks svg { inline-size: 38px; block-size: 38px; fill: currentColor; }
.uv-marq-shout { padding-block: 34px; background: #ff6a3d; color: #2a0f06; font: 900 clamp(64px, 15cqi, 118px)/1 "Arial Black", "Helvetica Neue", Impact, sans-serif; letter-spacing: -.07em; white-space: nowrap; }
.uv-marq-shout svg { flex: none; inline-size: .62em; block-size: .62em; }
.uv-marq-said { padding-block: 30px; background: #17352b; }
.uv-marq-said figure { inline-size: 268px; margin: 0; padding: 18px 20px; border-radius: 16px; background: #f6f3e6; }
.uv-marq-said figure:nth-child(even) { background: #bfe06a; }
.uv-marq-said blockquote { margin: 0; }
.uv-marq-said figcaption { margin-block-start: 10px; font-size: 15px; }
`;

/* sample companies and quotes: replace them with real ones, or leave the rows out */
const MARKS = [["Tallow", "M4 34 19 4l15 30zM19 20l-6 11h12z"], ["Ostrich & Co", "M19 3a16 16 0 1 0 0 32 16 16 0 0 0 0-32zm0 9a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"], ["Fernway", "M6 34C6 14 18 4 34 4c0 20-10 30-28 30zM10 30 26 12"], ["Bolt Hill", "M22 2 6 22h11l-3 14 18-21H20z"], ["Quarry", "M4 4h14v14H4zM21 4h13v14H21zM4 21h14v13H4zM27 21a7 7 0 1 1 0 13 7 7 0 0 1 0-13z"], ["Moonmilk", "M25 4a16 16 0 1 0 9 24A14 14 0 0 1 25 4z"]];
const SAID = [["We put it on the front page and people actually stopped to play with it.", "Sample quote, bakery owner"], ["Dropped in before lunch, shipped before tea.", "Sample quote, front-end"], ["The only moving thing on the site nobody complained about.", "Sample quote, support"], ["It loops. That's all I ever wanted.", "Sample quote, design lead"]];

export default function MarqueeSetExample() {
  const calm = useCalm(), [choice, setChoice] = useState<boolean>(), paused = choice ?? calm;
  return (
    <div className="uv-marq-demo">
      <Marquee label="Who uses it" speed={-46} gap={54} paused={paused} className="uv-marq-marks">
        {MARKS.map(([name, d]) => <a key={name} href={`#${name}`}><svg viewBox="0 0 38 38" aria-hidden="true"><path fillRule="evenodd" d={d} /></svg>{name}</a>)}
      </Marquee>
      <Marquee label="Made to be moved" speed={110} gap={26} lean paused={paused} className="uv-marq-shout">
        <span>Made to be moved</span>
        <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0l4 13 12-7-7 12 11 2-11 2 7 12-12-7-4 13-4-13-12 7 7-12-11-2 11-2-7-12 12 7z" fill="#fff0dc" /></svg>
      </Marquee>
      <Marquee label="What people say" speed={-34} gap={14} paused={paused} className="uv-marq-said">
        {SAID.map(([quote, who]) => <figure key={who}><blockquote>{quote}</blockquote><figcaption>{who}</figcaption></figure>)}
      </Marquee>
      <MarqueeButton paused={paused} onChange={setChoice} />
    </div>
  );
}
