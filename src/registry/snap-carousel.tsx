"use client";

/**
 * Snapping carousel. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Carousel label="Places to stay" autoplay={4200}>
 *     <Photo /> <Photo /> <Photo />
 *   </Carousel>
 *
 * Built on native scroll snapping, so swipes and trackpads feel right; a mouse can drag it too.
 * Every slide gets two CSS variables as it passes: --x (-1 … 1 across the view) and --far (0 in the
 * middle, 1 at the side), so layers inside it can drift. Autoplay stops at the first touch.
 */
import { Children, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const css = `
.uv-car { container-type: inline-size; display: grid; gap: 12px; }
.uv-car-track { --_w: min(66cqw, 760px); display: flex; gap: 22px; align-items: center; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding: 10px calc((100cqw - var(--_w)) / 2); cursor: grab; }
.uv-car-track::-webkit-scrollbar { display: none; }
.uv-car-track[data-drag] { scroll-snap-type: none; cursor: grabbing; user-select: none; }
.uv-car-track:focus-visible, .uv-car button:focus-visible { outline: 2px solid var(--uv-accent, currentColor); outline-offset: 2px; }
.uv-car-slide { flex: none; box-sizing: border-box; width: var(--_w); scroll-snap-align: center; transform: scale(calc(1 - .1 * var(--far, 0))); opacity: calc(1 - .5 * var(--far, 0)); }
.uv-car-nav { display: flex; align-items: center; justify-content: center; gap: 14px; }
.uv-car-nav button { box-sizing: border-box; margin: 0; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
.uv-car-nav > button { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid color-mix(in srgb, currentColor 40%, transparent); }
.uv-car-nav > button:hover:not(:disabled) { background: color-mix(in srgb, currentColor 14%, transparent); }
.uv-car-nav > button:disabled { opacity: .3; cursor: default; }
.uv-car-nav svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.uv-car-nav > button:not(:last-child) svg:dir(rtl) { transform: scaleX(-1); }
.uv-car-dots { display: flex; }
.uv-car-dots button { position: relative; width: 30px; height: 30px; }
.uv-car-dots button::before { content: ""; position: absolute; inset: 14px 4px; border-radius: 1px; background: currentColor; opacity: .35; }
.uv-car-dots button[aria-current]::before { inset: 13px 2px; opacity: 1; }
@container (max-width: 600px) { .uv-car-track { --_w: 82cqw; gap: 14px; } .uv-car-nav { gap: 8px; } .uv-car-dots button { width: 24px; } }
`;

const query = "(prefers-reduced-motion: reduce)";
const useStill = () =>
  useSyncExternalStore(
    (tell) => { const m = matchMedia(query); m.addEventListener("change", tell); return () => m.removeEventListener("change", tell); },
    () => matchMedia(query).matches,
    () => true,
  );

export function Carousel({ children, label, autoplay = 0 }: { children: ReactNode; label: string; /** milliseconds per slide; 0 is off */ autoplay?: number }) {
  const slides = Children.toArray(children);
  const last = slides.length - 1;
  const track = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const still = useStill();
  const [asked, setAsked] = useState<boolean | null>(null); /* null until you press play or touch it */
  const playing = asked ?? (autoplay > 0 && !still);
  const pause = () => setAsked(false);

  /* how far each slide's middle is from the view's, in pixels */
  const offset = (el: Element) => {
    const t = track.current!.getBoundingClientRect(), r = el.getBoundingClientRect();
    return r.left + r.width / 2 - (t.left + t.width / 2);
  };
  function go(i: number) {
    const el = track.current!.children[Math.max(0, Math.min(last, i))];
    track.current!.scrollBy({ left: offset(el), behavior: still ? "auto" : "smooth" });
  }

  useEffect(() => {
    const el = track.current!;
    let frame = 0;
    const paint = () => {
      let best = 0, near = Infinity;
      [...el.children].forEach((s, i) => {
        const d = offset(s) / (s as HTMLElement).offsetWidth;
        (s as HTMLElement).style.setProperty("--x", still ? "0" : Math.max(-1, Math.min(1, d)).toFixed(3));
        (s as HTMLElement).style.setProperty("--far", Math.min(1, Math.abs(d)).toFixed(3));
        if (Math.abs(d) < near) { near = Math.abs(d); best = i; }
      });
      setAt(best);
    };
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint); };
    later();
    const size = new ResizeObserver(later);
    size.observe(el);
    el.addEventListener("scroll", later, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); el.removeEventListener("scroll", later); };
  }, [still, slides.length]);

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => {
      if (document.hidden) return;
      const el = track.current!.children[at === last ? 0 : at + 1];
      track.current!.scrollBy({ left: offset(el), behavior: "smooth" });
    }, autoplay || 4000);
    return () => clearTimeout(id);
  }, [playing, at, last, autoplay]);

  /* touch scrolls natively; a mouse needs a hand */
  function drag(e: React.PointerEvent) {
    pause();
    if (e.pointerType !== "mouse" || e.button) return;
    const el = track.current!, x0 = e.clientX, s0 = el.scrollLeft;
    let v = 0, x = x0;
    el.dataset.drag = "";
    const move = (m: PointerEvent) => { v = m.clientX - x; x = m.clientX; el.scrollLeft = s0 - (x - x0); };
    const up = () => {
      removeEventListener("pointermove", move);
      const near = [...el.children].map(offset).reduce((b, d, i, all) => (Math.abs(d) < Math.abs(all[b]) ? i : b), 0);
      /* a flick goes one further, the way the hand was moving */
      const forward = -Math.sign(v) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
      const next = Math.abs(v) > 4 && near === at ? at + forward : near;
      go(next);
      setTimeout(() => delete el.dataset.drag, still ? 0 : 420);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up, { once: true });
  }

  const step = (by: number) => { pause(); go(at + by); };
  return (
    <div className="uv-car" role="region" aria-roledescription="carousel" aria-label={label}>
      <style href="uv-snap-carousel" precedence="medium">{css}</style>
      <div
        ref={track} className="uv-car-track" tabIndex={0} aria-label={label} role="group" onPointerDown={drag} onWheel={pause} onDragStart={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
          if (!by) return;
          e.preventDefault();
          step(getComputedStyle(e.currentTarget).direction === "rtl" ? -by : by);
        }}
      >
        {slides.map((s, i) => <div key={i} className="uv-car-slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>{s}</div>)}
      </div>
      <div className="uv-car-nav">
        <button type="button" aria-label="Previous" disabled={at === 0} onClick={() => step(-1)}><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg></button>
        <div className="uv-car-dots">
          {slides.map((_, i) => <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-current={i === at || undefined} onClick={() => { pause(); go(i); }} />)}
        </div>
        <button type="button" aria-label="Next" disabled={at === last} onClick={() => step(1)}><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg></button>
        {autoplay ? (
          <button type="button" aria-label={playing ? "Pause autoplay" : "Start autoplay"} onClick={() => setAsked(!playing)}><svg viewBox="0 0 24 24"><path d={playing ? "M9 6v12M15 6v12" : "m9 6 9 6-9 6Z"} /></svg></button>
        ) : null}
      </div>
    </div>
  );
}

/* the layers of each picture move at their own speed */
const drift = (px: number) => ({ transform: `translateX(calc(var(--x, 0) * ${px}px))` });
function Place({ name, note, sky, far, mid, near }: { name: string; note: string; sky: string; far: ReactNode; mid: ReactNode; near: ReactNode }) {
  return (
    <figure style={{ position: "relative", height: 380, margin: 0, overflow: "hidden", borderRadius: 6 }}>
      <svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M-80 0h760v440H-80z" fill={sky} />
        <g style={drift(70)}>{far}</g>
        <g style={drift(36)}>{mid}</g>
        {near}
      </svg>
      <figcaption style={{ ...drift(-60), position: "absolute", insetInline: 24, bottom: 22, color: "#fff" }}>
        <span style={{ display: "block", font: '400 clamp(28px, 5vw, 46px)/1 Didot, "Bodoni MT", Georgia, serif' }}>{name}</span>
        {note}
      </figcaption>
    </figure>
  );
}

export default function SnapCarouselExample() {
  return (
    <div style={{ padding: "20px 0", borderRadius: 14, overflow: "hidden", background: "#11151c", color: "#f6f1e7", font: '15px/1.4 "Avenir Next", system-ui, sans-serif' }}>
      <Carousel label="Places to stay" autoplay={4200}>
        <Place
          name="Salt house" note="Two rooms above a tidal pool" sky="#f2c9a1"
          far={<><circle cx="430" cy="130" r="58" fill="#fff0d6" /><path d="M-80 210h760v90H-80z" fill="#d98e6f" /></>}
          mid={<><path d="M120 270V170h70v-34h96v134Z" fill="#fff7ea" /><path d="M210 166h20v40h-20zM248 166h20v40h-20zM142 200h22v30h-22z" fill="#2f4a57" /><path d="M-80 268q200-26 380 0t400-8v60H-80Z" fill="#b5654c" /></>}
          near={<path d="M-80 310q180-28 360 0t400-6v140H-80Z" fill="#1f4350" />}
        />
        <Place
          name="Pine station" note="Sleep under the last stop on the line" sky="#1d3b41"
          far={<><circle cx="150" cy="96" r="34" fill="#f5e6b8" /><path d="m-80 300 150-170 120 130 130-160 160 180 90-90 110 120v140H-80Z" fill="#2d5a5c" /></>}
          mid={<path d="m40 340 46-150 46 150ZM130 350l36-120 36 120ZM470 350l50-170 50 170ZM400 350l34-110 34 110Z" fill="#143034" />}
          near={<><path d="M200 340v-70h200v70Z" fill="#c2552d" /><path d="m186 274 114-46 114 46Z" fill="#7d2f1a" /><path d="M226 290h30v26h-30zM284 290h32v50h-32zM344 290h30v26h-30z" fill="#ffd27d" /><path d="M-80 338h760v110H-80z" fill="#0c2226" /></>}
        />
        <Place
          name="Blue hour pier" note="Your boat is the front door" sky="#3b4c8a"
          far={<><path d="M-80 190h760v70H-80z" fill="#6c74b4" /><path d="M90 60h.1M240 100h.1M380 48h.1M520 110h.1" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>}
          mid={<><path d="M330 250v-80l54-40 54 40v80Z" fill="#f3e9da" /><path d="M368 190h32v60h-32z" fill="#ffb861" /><path d="M-80 250h760v14H-80zM60 262h10v90H60zM180 262h10v90h-10zM300 262h10v90h-10zM420 262h10v90h-10zM540 262h10v90h-10z" fill="#1d2450" /></>}
          near={<path d="M-80 316h760v130H-80z" fill="#26336b" />}
        />
      </Carousel>
    </div>
  );
}
