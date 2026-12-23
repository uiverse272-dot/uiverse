"use client";

/**
 * Photo gallery with lightbox. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PhotoGallery photos={[{ src: "/dune.jpg", thumb: "/dune-400.jpg", width: 3000, height: 2000, title: "Dune", alt: "A tall dune at noon" }]} />
 *
 * `width` and `height` lay the rows out before anything has loaded. In the viewer: arrow keys or a
 * swipe change the photo, wheel, pinch, double tap, + and - zoom, dragging pans, I shows the details
 * and Escape or a pull down closes. The histogram is read from the pixels, so it needs pictures from
 * your own site or a CDN that sends CORS headers, and is left out otherwise.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const css = `
.uv-gal, .uv-gal * { box-sizing: border-box; }
.uv-gal { --_a: var(--uv-accent, #dcb88f); --_bg: var(--uv-surface, #0b0b0a); --_ink: var(--uv-ink, #ece9e2); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_bg)); --_raise: color-mix(in srgb, var(--_ink) 6%, var(--_bg)); --_hover: color-mix(in srgb, var(--_ink) 13%, var(--_bg)); --_ease: cubic-bezier(.2, .75, .2, 1); --_mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace; container-type: inline-size; background: var(--_bg); color: var(--_ink); font: 14px/1.5 "Avenir Next", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif; }
.uv-gal button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-gal :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-gal svg { display: block; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.uv-gal :where(h2, h3, p, dl, dd) { margin: 0; }
.uv-gal-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 32px; padding: 18px 16px 14px; }
.uv-gal-top h2 { font-size: 20px; font-weight: 600; }
.uv-gal-chips { display: flex; flex-wrap: wrap; gap: 2px 22px; }
.uv-gal-chips button { height: 32px; border-bottom: 1px solid transparent; color: var(--_soft); white-space: nowrap; transition: color .15s, border-color .2s; }
.uv-gal-chips button:hover, .uv-gal-chips button[aria-pressed="true"] { color: var(--_ink); }
.uv-gal-chips button[aria-pressed="true"] { border-color: var(--_a); }
.uv-gal-chips sup { margin-inline-start: 4px; font: 11px/1 var(--_mono); }
/* every photo grows in step with its own proportions, so the photos in a row always share one height */
.uv-gal-rows { --_h: clamp(118px, 22cqi, var(--_row)); display: flex; flex-wrap: wrap; gap: clamp(4px, .6cqi, 6px); padding: 0 16px 16px; }
.uv-gal-rows[data-few] { --_h: clamp(150px, 31cqi, calc(var(--_row) * 1.4)); }
.uv-gal-rows::after { content: ""; flex: 1e7 0 0; }
.uv-gal .uv-gal-cell { position: relative; flex: calc(var(--r) * 100) 1 calc(var(--r) * var(--_h)); max-width: 100%; aspect-ratio: var(--r); overflow: hidden; background: var(--_raise); }
.uv-gal-cell img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .35s var(--_ease); }
.uv-gal-cell:hover img { transform: scale(1.015); }
.uv-gal .uv-gal-cell:focus-visible { z-index: 1; outline: 2px solid #fff; outline-offset: -2px; box-shadow: inset 0 0 0 4px #000; }
.uv-gal-cell > span { position: absolute; inset: auto 0 0; padding: 30px 12px 10px; background: linear-gradient(to top, #000c, #00000080 55%, transparent); color: #fff; font-size: 13px; line-height: 1.4; text-align: start; opacity: 0; transition: opacity .18s; }
.uv-gal-cell small { display: block; color: #d9d6cd; font-size: 12px; }
.uv-gal-cell:hover > span, .uv-gal-cell:focus-visible > span { opacity: 1; }
@media (hover: none) { .uv-gal-cell > span { display: none; } }

.uv-gal-box { position: fixed; inset: 0; width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: none; color: var(--_ink); }
.uv-gal-box[open] { display: grid; grid-template: "bar panel" 56px "stage panel" minmax(0, 1fr) "strip panel" 76px / minmax(0, 1fr) auto; }
.uv-gal-box::backdrop { background: none; }
.uv-gal-shade { position: absolute; inset: 0; background: color-mix(in srgb, var(--_bg) 60%, #000); }
.uv-gal-shade, .uv-gal-bar, .uv-gal-strip, .uv-gal-panel, .uv-gal .uv-gal-turn { animation: uv-gal-in .28s var(--_ease); transition: opacity .22s; }
.uv-gal-box[data-closing] :is(.uv-gal-shade, .uv-gal-bar, .uv-gal-strip, .uv-gal-panel, .uv-gal-turn) { opacity: 0 !important; }
@keyframes uv-gal-in { from { opacity: 0; } }
.uv-gal-bar { grid-area: bar; position: relative; display: flex; align-items: center; gap: 4px; padding-inline: 20px 8px; }
.uv-gal-bar p { flex: 1; min-width: 0; overflow: hidden; color: var(--_soft); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.uv-gal-bar p b { margin-inline-end: 12px; color: var(--_ink); font: 13px var(--_mono); }
.uv-gal .uv-gal-bar button { flex: none; display: grid; place-items: center; min-width: 44px; height: 44px; border-radius: 6px; font: 12.5px var(--_mono); }
.uv-gal-bar button:hover:not(:disabled), .uv-gal-bar button[aria-pressed="true"] { background: var(--_hover); }
.uv-gal-bar button[aria-pressed="true"] { color: var(--_a); }
.uv-gal-bar button:disabled { opacity: .4; cursor: default; }
.uv-gal-stage { grid-area: stage; position: relative; overflow: hidden; outline: 0 !important; touch-action: none; user-select: none; -webkit-user-select: none; }
.uv-gal-stage[data-fly] { z-index: 2; overflow: visible; }
.uv-gal-stage[data-fly] .uv-gal-slide:not([data-now]) { visibility: hidden; }
.uv-gal-track { position: absolute; inset: 0; }
.uv-gal-slide { position: absolute; top: 0; inset-inline-start: calc(var(--d) * (100% + 40px)); display: grid; place-items: center; width: 100%; height: 100%; padding: 0 clamp(0px, 2.5vw - 9px, 16px); container-type: size; }
.uv-gal-slide img { display: block; width: min(100cqw, 100cqh * var(--r)); max-width: none; height: auto; aspect-ratio: var(--r); background-size: cover; cursor: zoom-in; -webkit-user-drag: none; }
.uv-gal-stage[data-zoomed] img { cursor: grab; }
.uv-gal-stage[data-zoomed] img:active { cursor: grabbing; }
.uv-gal .uv-gal-turn { position: absolute; top: calc(50% - 32px); display: grid; place-items: center; width: 44px; height: 64px; border-radius: 6px; background: #0c0c0b99; color: #fff; }
.uv-gal .uv-gal-turn:hover { background: #0c0c0bd9; }
.uv-gal-turn:first-of-type { inset-inline-start: 12px; }
.uv-gal-turn:last-of-type { inset-inline-end: 12px; }
.uv-gal-turn svg:dir(rtl) { transform: scaleX(-1); }
.uv-gal-strip { grid-area: strip; position: relative; display: flex; align-items: center; gap: 4px; padding: 8px 20px 12px; overflow: auto hidden; overscroll-behavior: contain; scrollbar-width: none; }
.uv-gal-strip button { flex: none; width: calc(52px * clamp(.72, var(--r), 1.6)); height: 52px; opacity: .55; transition: opacity .15s; }
.uv-gal-strip button:hover, .uv-gal-strip button:focus-visible { opacity: .9; }
.uv-gal-strip button[aria-current="true"] { opacity: 1; box-shadow: 0 0 0 1px #000, 0 0 0 2px var(--_ink); }
.uv-gal-strip img { display: block; width: 100%; height: 100%; object-fit: cover; }
.uv-gal-panel { grid-area: panel; position: relative; width: 320px; padding: 20px; overflow-y: auto; overscroll-behavior: contain; border-inline-start: 1px solid var(--_hover); background: color-mix(in srgb, var(--_raise) 75%, #000); }
.uv-gal-panel h3 { font-size: 20px; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.uv-gal-panel > p { margin-top: 4px; color: var(--_soft); }
.uv-gal-panel > p + p { margin-top: 12px; color: inherit; }
.uv-gal .uv-gal-histo { width: 100%; height: 72px; margin-top: 18px; border: 1px solid var(--_hover); background: #0d0d0c; stroke: none; }
.uv-gal-histo path { mix-blend-mode: screen; opacity: .85; }
.uv-gal-panel dl { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; margin-top: 10px; }
.uv-gal-panel dl div { padding: 10px 0; border-bottom: 1px solid var(--_hover); }
.uv-gal-panel dt { color: var(--_soft); font-size: 12px; }
.uv-gal-panel dd { font: 13px/1.5 var(--_mono); overflow-wrap: anywhere; }
.uv-gal .uv-gal-copy { width: 100%; min-height: 44px; margin-top: 16px; border: 1px solid color-mix(in srgb, var(--_ink) 45%, var(--_bg)); border-radius: 6px; }
.uv-gal-copy:hover { background: var(--_hover); }
.uv-gal-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (max-width: 899px) {
  .uv-gal-box[open] { grid-template: "bar" 52px "stage" minmax(0, 1fr) "strip" 72px / minmax(0, 1fr); }
  .uv-gal-panel { position: absolute; inset: auto 0 0; z-index: 3; width: auto; max-height: 68%; border: 0; border-radius: 12px 12px 0 0; box-shadow: 0 -1px 0 var(--_hover); }
}
@media (max-width: 480px) { .uv-gal-bar p b ~ span, .uv-gal .uv-gal-bar button[data-reset] { display: none; } }
@media (prefers-reduced-motion: reduce) { .uv-gal *, .uv-gal-box { transition: none !important; animation: none !important; } }
`;

export type Photo = {
  src: string;
  /** a smaller file for the rows and the filmstrip */
  thumb?: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  place?: string;
  /** photos with a series can be filtered by it */
  series?: string;
  note?: string;
  /** rows for the details panel, such as ["Lens", "35 mm"] */
  details?: [label: string, value: string][];
};

const TEXT = {
  all: "All", filter: "Filter by series", viewer: "Photo viewer", of: "{i} of {n}", zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset zoom", info: "Photo details",
  close: "Close viewer", previous: "Previous photo", next: "Next photo", filmstrip: "Filmstrip", copy: "Copy link to this photo", copied: "Link copied", failed: "Couldn't copy the link",
};
type Text = typeof TEXT;

const MAX = 6, EASE = "cubic-bezier(.2,.75,.2,1)";
/** The transform that lays the photo in the viewer exactly over its thumbnail. */
function over(stage: HTMLElement, thumb: HTMLElement) {
  const a = stage.getBoundingClientRect(), b = thumb.getBoundingClientRect();
  return `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${b.width / picture(stage).offsetWidth})`;
}
const picture = (stage: HTMLElement) => stage.querySelector<HTMLElement>("[data-now] img")!;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ratio = (p: Photo) => ({ "--r": p.width / p.height }) as CSSProperties;
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function PhotoGallery({ photos, title, rowHeight = 248, linkFor, text }: {
  photos: Photo[];
  title?: ReactNode;
  /** the height rows aim for on a wide page, in pixels */
  rowHeight?: number;
  /** adds a button that copies the address you return */
  linkFor?: (photo: Photo) => string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}) {
  const t = { ...TEXT, ...text };
  const [series, setSeries] = useState<string>();
  const [open, setOpen] = useState<{ at: number; from: HTMLElement }>();
  const cells = useRef(new Map<Photo, HTMLElement>());
  const before = useRef<Map<Photo, DOMRect>>(null);
  const all = [...new Set(photos.flatMap((p) => p.series ?? []))];
  const shown = series ? photos.filter((p) => p.series === series) : photos;

  function filter(s?: string) {
    before.current = new Map([...cells.current].map(([p, el]) => [p, el.getBoundingClientRect()]));
    setSeries(s);
  }
  /* each photo that stays slides from where it was to where it is now */
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || calm()) return;
    for (const [p, el] of cells.current) {
      const a = was.get(p), b = el.getBoundingClientRect();
      if (a) el.animate({ transformOrigin: ["0 0", "0 0"], transform: [`translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width}, ${a.height / b.height})`, "none"] }, { duration: 320, easing: EASE });
      else el.animate({ opacity: [0, 1], transform: ["translateY(8px)", "none"] }, { duration: 260, delay: 60, easing: EASE, fill: "backwards" });
    }
  }, [series]);

  return (
    <section className="uv-gal">
      <style href="uv-gallery-lightbox" precedence="medium">{css}</style>
      {title || all.length ? (
        <div className="uv-gal-top">
          {title ? <h2>{title}</h2> : <span />}
          {all.length ? (
            <div className="uv-gal-chips" role="group" aria-label={t.filter}>
              {[undefined, ...all].map((s) => <button key={s ?? ""} type="button" aria-pressed={s === series} onClick={() => filter(s)}>{s ?? t.all}<sup>{s ? photos.filter((p) => p.series === s).length : photos.length}</sup></button>)}
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="uv-gal-rows" data-few={shown.length <= 6 || undefined} style={{ "--_row": `${rowHeight}px` } as CSSProperties}>
        {shown.map((p, i) => (
          <button key={p.src} type="button" className="uv-gal-cell" style={ratio(p)} aria-haspopup="dialog" onClick={(e) => setOpen({ at: i, from: e.currentTarget })} ref={(el) => { cells.current.set(p, el!); return () => { cells.current.delete(p); }; }}>
            <img src={p.thumb ?? p.src} alt={p.alt} loading="lazy" draggable={false} />
            <span>{p.title}{p.place ? <small>{p.place}</small> : null}</span>
          </button>
        ))}
      </div>
      {open ? <Lightbox photos={shown} start={open.at} from={open.from} thumbOf={(p) => cells.current.get(p)!} linkFor={linkFor} text={t} onClose={(p) => { setOpen(undefined); cells.current.get(p)?.focus({ preventScroll: true }); }} /> : null}
    </section>
  );
}

function Lightbox({ photos, start, from, thumbOf, onClose, linkFor, text }: { photos: Photo[]; start: number; from: HTMLElement; thumbOf: (p: Photo) => HTMLElement; onClose: (last: Photo) => void; linkFor?: (p: Photo) => string; text: Text }) {
  const n = photos.length;
  /* counts on past the ends, so the last photo and the first are neighbours like any others */
  const [pos, setPos] = useState(start);
  const photoAt = (k: number) => photos[((k % n) + n) % n];
  const index = ((pos % n) + n) % n, photo = photos[index];
  const [zoom, setZoom] = useState(1);
  const [info, setInfo] = useState(() => innerWidth >= 900);
  const dialog = useRef<HTMLDialogElement>(null), shade = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const view = useRef({ s: 1, x: 0, y: 0 }); /* zoom, and how far the photo is moved from the middle */
  const entry = useRef<number | "fade">(null); /* where the track slides in from after a change */
  const points = useRef(new Map<number, { x: number; y: number }>());
  const grip = useRef<{ mode: "" | "pan" | "swipe" | "down" | "pinch"; x: number; y: number; ox: number; oy: number; time: number; photo: boolean }>(null);
  const lastTap = useRef(0);

  const side = () => (getComputedStyle(stage.current!).direction === "rtl" ? -1 : 1);
  /* written straight to the element: a pan should not render the filmstrip sixty times a second */
  const paint = useCallback((smooth: boolean) => {
    const box = stage.current!, img = picture(box), v = view.current;
    const keep = (at: number, size: number, room: number) => { const most = Math.max(0, (size * v.s - room) / 2); return Math.max(-most, Math.min(most, at)); };
    v.x = keep(v.x, img.offsetWidth, box.clientWidth);
    v.y = keep(v.y, img.offsetHeight, box.clientHeight);
    img.style.transition = smooth && !calm() ? `transform .22s ${EASE}` : "none";
    img.style.transform = v.s === 1 ? "" : `translate(${v.x}px, ${v.y}px) scale(${v.s})`;
    setZoom(v.s);
  }, []);
  /** Zooms to `s` and keeps the point under the pointer still. */
  const zoomTo = useCallback((s: number, smooth: boolean, clientX?: number, clientY?: number) => {
    const box = stage.current!.getBoundingClientRect(), v = view.current, next = Math.max(1, Math.min(MAX, s));
    const x = clientX === undefined ? 0 : clientX - box.x - box.width / 2, y = clientY === undefined ? 0 : clientY - box.y - box.height / 2;
    v.x = x - ((x - v.x) * next) / v.s;
    v.y = y - ((y - v.y) * next) / v.s;
    v.s = next;
    paint(smooth);
  }, [paint]);

  /* the photo flies here from its own place in the rows */
  useLayoutEffect(() => {
    const box = stage.current!;
    if (!dialog.current!.open) dialog.current!.showModal();
    box.focus({ preventScroll: true });
    if (calm()) return;
    box.dataset.fly = "";
    const flight = picture(box).animate({ transform: [over(box, from), "none"] }, { duration: 360, easing: EASE });
    flight.onfinish = () => { delete box.dataset.fly; };
    return () => flight.cancel();
  }, [from]);
  /* and leaves a gap there while it is away */
  useEffect(() => {
    const thumb = thumbOf(photo);
    thumb.style.opacity = "0";
    return () => { thumb.style.opacity = ""; };
  }, [photo, thumbOf]);
  useLayoutEffect(() => {
    const start = entry.current;
    entry.current = null;
    track.current!.style.transform = "";
    if (start === null || calm()) return;
    track.current!.animate(start === "fade" ? { opacity: [0.2, 1] } : { transform: [`translateX(${start}px)`, "none"] }, { duration: 300, easing: EASE });
  }, [pos]);
  useEffect(() => {
    const box = stage.current!;
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoomTo(view.current.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0028)), false, e.clientX, e.clientY); };
    const size = new ResizeObserver(() => paint(false));
    box.addEventListener("wheel", wheel, { passive: false }); /* React's own wheel listener can't stop the page scrolling */
    size.observe(box);
    return () => { box.removeEventListener("wheel", wheel); size.disconnect(); };
  }, [paint, zoomTo]);

  function show(to: number, from: number | "fade") {
    view.current = { s: 1, x: 0, y: 0 };
    paint(false);
    entry.current = from;
    setPos(to);
  }
  function go(d: number) {
    if (n < 2) return;
    /* starts from wherever a swipe, or the slide before it, has got to */
    const now = new DOMMatrix(getComputedStyle(track.current!).transform).m41;
    show(pos + d, now + d * side() * (stage.current!.clientWidth + 40));
  }
  const jump = (k: number) => { if (k !== index) show(pos + k - index, "fade"); };
  function settle() {
    const from = getComputedStyle(track.current!).transform;
    track.current!.style.transform = shade.current!.style.opacity = "";
    if (!calm()) track.current!.animate({ transform: [from, "none"] }, { duration: 240, easing: EASE });
  }
  function close(pulled = 0) {
    const box = dialog.current!, v = view.current;
    if (box.dataset.closing !== undefined) return;
    if (calm()) return box.close();
    box.dataset.closing = stage.current!.dataset.fly = track.current!.style.transform = "";
    thumbOf(photo).scrollIntoView({ block: "nearest" });
    picture(stage.current!).animate({ transform: [`translate(${v.x}px, ${v.y + pulled}px) scale(${v.s})`, over(stage.current!, thumbOf(photo))] }, { duration: 300, easing: EASE, fill: "forwards" }).onfinish = () => box.close();
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.button || (e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    grip.current = { mode: points.current.size > 1 ? "pinch" : "", x: e.clientX, y: e.clientY, ox: view.current.x, oy: view.current.y, time: e.timeStamp, photo: e.target instanceof HTMLImageElement };
    if (points.current.size > 1) settle();
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current, was = points.current.get(e.pointerId), v = view.current;
    if (!g || !was) return;
    points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.mode === "pinch") {
      const other = [...points.current].find(([id]) => id !== e.pointerId)?.[1];
      if (!other) return;
      v.x += (e.clientX - was.x) / 2;
      v.y += (e.clientY - was.y) / 2;
      zoomTo((v.s * Math.hypot(e.clientX - other.x, e.clientY - other.y)) / Math.max(1, Math.hypot(was.x - other.x, was.y - other.y)), false, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      return;
    }
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.mode && Math.hypot(dx, dy) > 6) g.mode = v.s > 1 ? "pan" : Math.abs(dx) >= Math.abs(dy) ? "swipe" : "down";
    if (g.mode === "pan") { v.x = g.ox + dx; v.y = g.oy + dy; paint(false); }
    if (g.mode === "swipe") track.current!.style.transform = `translateX(${n > 1 ? dx : dx / 4}px)`;
    if (g.mode === "down") { track.current!.style.transform = `translateY(${dy}px)`; shade.current!.style.opacity = String(Math.max(0.3, 1 - Math.abs(dy) / 420)); }
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const g = grip.current;
    if (!points.current.delete(e.pointerId) || !g || points.current.size) return;
    grip.current = null;
    const dx = e.clientX - g.x, dy = e.clientY - g.y, ended = e.type === "pointerup";
    if (!g.mode && ended) {
      if (e.timeStamp - lastTap.current < 300) zoomTo(view.current.s > 1 ? 1 : 2.5, true, e.clientX, e.clientY);
      else if (!g.photo) close();
      lastTap.current = e.timeStamp;
    } else if (g.mode === "swipe") {
      const far = Math.abs(dx) > Math.min(120, innerWidth * 0.2) || (Math.abs(dx) > 30 && e.timeStamp - g.time < 240);
      if (ended && far && n > 1) go(dx < 0 ? side() : -side());
      else settle();
    } else if (g.mode === "down") {
      if (ended && Math.abs(dy) > 120) close(dy);
      else settle();
    }
  }
  function key(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const v = view.current, arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (arrow && v.s > 1) { v.x -= arrow[0] * 80; v.y -= arrow[1] * 80; paint(true); }
    else if (arrow?.[0]) go(arrow[0] * side());
    else if (e.key === "+" || e.key === "=") zoomTo(v.s * 1.6, true);
    else if (e.key === "-") zoomTo(v.s / 1.6, true);
    else if (e.key === "0") zoomTo(1, true);
    else if (e.key.toLowerCase() === "i") setInfo(!info);
    else if (e.key === "Home") jump(0);
    else if (e.key === "End") jump(n - 1);
    else return;
    e.preventDefault();
  }

  const count = text.of.replace("{i}", String(index + 1)).replace("{n}", String(n));
  return (
    <dialog
      ref={dialog} className="uv-gal-box" aria-label={text.viewer} onKeyDown={key} onClose={() => onClose(photo)}
      onCancel={(e) => { e.preventDefault(); if (info && innerWidth < 900) setInfo(false); else close(); }}
    >
      <div className="uv-gal-shade" ref={shade} />
      <div className="uv-gal-bar">
        <p><b><bdi>{count}</bdi></b><span>{photo.series}</span></p>
        <button type="button" aria-label={text.zoomOut} disabled={zoom <= 1} onClick={() => zoomTo(view.current.s / 1.6, true)}><Icon d="M5 12h14" /></button>
        <button type="button" aria-label={text.reset} data-reset onClick={() => zoomTo(1, true)}>{Math.round(zoom * 100)}%</button>
        <button type="button" aria-label={text.zoomIn} disabled={zoom >= MAX} onClick={() => zoomTo(view.current.s * 1.6, true)}><Icon d="M12 5v14M5 12h14" /></button>
        <button type="button" aria-label={text.info} aria-pressed={info} onClick={() => setInfo(!info)}><Icon d="M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 11v5.5M12 7.8v.2" /></button>
        <button type="button" aria-label={text.close} onClick={() => close()}><Icon d="M6 6l12 12M18 6 6 18" /></button>
      </div>
      <div className="uv-gal-stage" ref={stage} tabIndex={-1} role="group" aria-label={photo.title} data-zoomed={zoom > 1 || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <div className="uv-gal-track" ref={track}>
          {(n > 1 ? [-1, 0, 1] : [0]).map((d) => {
            const p = photoAt(pos + d);
            return <div key={pos + d} className="uv-gal-slide" data-now={d === 0 || undefined} aria-hidden={d !== 0} style={{ "--d": d, ...ratio(p) } as CSSProperties}><img src={p.src} alt={p.alt} draggable={false} style={{ backgroundImage: `url(${JSON.stringify(p.thumb ?? p.src)})` }} /></div>;
          })}
        </div>
        {n > 1 ? <><button type="button" className="uv-gal-turn" aria-label={text.previous} onClick={() => go(-1)}><Icon d="m15 5-7 7 7 7" /></button><button type="button" className="uv-gal-turn" aria-label={text.next} onClick={() => go(1)}><Icon d="m9 5 7 7-7 7" /></button></> : null}
      </div>
      <Filmstrip photos={photos} index={index} label={text.filmstrip} onPick={jump} />
      {info ? (
        <aside className="uv-gal-panel" aria-label={text.info}>
          <h3>{photo.title}</h3>
          {photo.place ? <p>{photo.place}</p> : null}
          {photo.note ? <p>{photo.note}</p> : null}
          <Histogram key={photo.src} photo={photo} />
          {photo.details ? <dl>{photo.details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><bdi>{v}</bdi></dd></div>)}</dl> : null}
          {linkFor ? <CopyLink key={photo.title} url={linkFor(photo)} text={text} /> : null}
        </aside>
      ) : null}
      <p className="uv-gal-say" aria-live="polite">{count}: {photo.title}</p>
    </dialog>
  );
}

function Filmstrip({ photos, index, label, onPick }: { photos: Photo[]; index: number; label: string; onPick: (k: number) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const el = strip.current!, now = el.children[index] as HTMLElement;
    el.scrollTo({ left: now.offsetLeft - (el.clientWidth - now.offsetWidth) / 2, behavior: first.current || calm() ? "instant" : "smooth" });
    first.current = false;
    if (el.contains(document.activeElement)) now.focus({ preventScroll: true });
  }, [index]);
  return (
    <div className="uv-gal-strip" ref={strip} role="group" aria-label={label}>
      {photos.map((p, k) => <button key={p.src} type="button" aria-label={p.title} aria-current={k === index} tabIndex={k === index ? 0 : -1} style={ratio(p)} onClick={() => onPick(k)}><img src={p.thumb ?? p.src} alt="" loading="lazy" draggable={false} /></button>)}
    </div>
  );
}

function CopyLink({ url, text }: { url: string; text: Text }) {
  const [said, setSaid] = useState("");
  return <button type="button" className="uv-gal-copy" onClick={async () => { try { await navigator.clipboard.writeText(url); setSaid(text.copied); } catch { setSaid(text.failed); } }}><span aria-live="polite">{said || text.copy}</span></button>;
}

/** How much of the photo is dark, middling and bright, in each colour. */
function Histogram({ photo }: { photo: Photo }) {
  const [paths, setPaths] = useState<string[]>();
  const src = photo.thumb ?? photo.src, shape = photo.width / photo.height;
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas"), w = (canvas.width = 140), h = (canvas.height = Math.max(1, Math.round(140 / shape)));
      const pen = canvas.getContext("2d")!;
      pen.drawImage(img, 0, 0, w, h);
      const data = pen.getImageData(0, 0, w, h).data, bins = [0, 1, 2].map(() => new Array<number>(64).fill(0));
      for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) bins[c][data[i + c] >> 2]++;
      const soft = bins.map((b) => b.map((v, i) => ((b[i - 1] ?? v) + v * 2 + (b[i + 1] ?? v)) / 4));
      const top = soft.flat().sort((a, b) => a - b)[188] || 1; /* a few spikes may run off the top */
      setPaths(soft.map((b) => `M0 72${b.map((v, i) => `L${((i / 63) * 256).toFixed(1)} ${(72 - Math.min(1, v / top) * 66).toFixed(1)}`).join("")}L256 72Z`));
    };
    img.onerror = () => setPaths([]);
    img.src = src;
    return () => { img.onload = img.onerror = null; };
  }, [src, shape]);
  if (paths && !paths.length) return null;
  return <svg className="uv-gal-histo" viewBox="0 0 256 72" preserveAspectRatio="none" aria-hidden="true">{paths?.map((d, i) => <path key={i} d={d} fill={["#d9584f", "#4fae74", "#4a84d9"][i]} />)}</svg>;
}

/* Sample photos: drawn here, with invented titles and details. Yours are ordinary image files. */
function draw(w: number, h: number, sky: string[], shapes: [fill: string, d: string][]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><linearGradient id="s" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient><path fill="url(#s)" d="M0 0h${w}v${h}H0z"/>${shapes.map(([fill, d]) => `<path fill="${fill}" d="${d}"/>`).join("")}</svg>`;
  return { src: `data:image/svg+xml,${encodeURIComponent(svg)}`, width: w, height: h };
}
const shot = (lens: string, aperture: string, shutter: string, taken: string): Photo["details"] => [["Lens", lens], ["Aperture", aperture], ["Shutter", shutter], ["Taken", taken]];
const SAMPLE: Photo[] = [
  { ...draw(1200, 600, ["#6f9ba3", "#f0c79a", "#e8b48c"], [["#d9ab87", "M0 230Q300 170 600 220T1200 190V600H0z"], ["#a98c74", "M0 320Q280 250 620 330T1200 280V600H0z"], ["#5f665d", "M0 420Q340 330 700 410T1200 390V600H0z"], ["#1f3b42", "M0 540Q300 480 640 530T1200 500V600H0z"]]), title: "Five ridges before breakfast", place: "Northern pass", series: "High ground", alt: "Pale ridges fading into morning haze", note: "The haze burned off about four minutes after this.", details: shot("200 mm", "f/8", "1/250 s", "4 Oct 2025") },
  { ...draw(800, 1000, ["#1b57a6", "#3f86cf"], [["#d8437f", "M80 160h460v680H0V300h80z"], ["#e5a528", "M540 340h260v500H540z"], ["#0d1626", "M370 220h100v230H370z"], ["#e6d8c4", "M40 840v-60h60v-60h60v-60h60v-60h60v-60h60v-60h60v-60h70v420z"], ["#b98a55", "M0 840h800v160H0z"]]), title: "Pink stair, noon", place: "Old harbour", series: "Concrete", alt: "A pale stair climbing a pink wall under a deep blue sky", details: shot("35 mm", "f/11", "1/500 s", "18 Jun 2024") },
  { ...draw(1200, 800, ["#2d7fc4", "#7db9dd"], [["#d99a5e", "M0 420Q600 330 1200 300V800H0z"], ["#ee9a3f", "M0 560 570 230Q600 560 700 720H0z"], ["#5a2620", "M570 230Q760 500 1200 470V700H700Q600 560 570 230z"], ["#c9702a", "M0 740Q500 660 1200 690V800H0z"]]), title: "Walker's crest", place: "Southern dunes", series: "Dry country", alt: "A sharp dune, one side orange and the other in deep shade", note: "We waited two hours for the shadow to reach the bottom.", details: shot("200 mm", "f/9", "1/500 s", "27 Nov 2025") },
  { ...draw(700, 1050, ["#16264d", "#b2476f", "#f2a65a"], [["#17141c", "M250 900 280 260l40-50 60 30 30 660z"], ["#2a2440", "M540 860l20-240 30-10 20 250z"], ["#e8dbe4", "M0 830Q350 780 700 830V920Q350 880 0 930z"], ["#0c1018", "M0 960Q350 900 700 970V1050H0z"]]), title: "Two stacks, long exposure", place: "West cliffs", series: "Tidelines", alt: "Two dark sea stacks in pale mist under a red evening sky", details: shot("50 mm", "f/11", "30 s", "2 Mar 2026") },
  { ...draw(1200, 800, ["#22406b", "#d98a80", "#f7c67d", "#3f7183", "#173f55"], [["#152a3a", "M0 400V290l70-20 90 80 130 50z"], ["#203a4c", "M1200 390 960 400l240-40z"], ["#ffe6b0", "M600 392a16 16 0 1 1 32 0zM600 440h40v4h-40zM580 480h70v5h-70zM610 530h50v5h-50z"], ["#0e1b26", "M0 740Q300 680 560 800H0z"]]), title: "Last light, flat water", place: "Inner bay", series: "Tidelines", alt: "A low sun over still water between dark headlands", details: shot("85 mm", "f/5.6", "1/60 s", "11 Aug 2025") },
  { ...draw(1000, 800, ["#5b93c7", "#e9cfc0"], [["#2c4c86", "M120 560 520 90 640 200 900 560z"], ["#c8566a", "M120 560 520 90l20 210-90 60 40 200z"], ["#f4c8b8", "M520 90 420 220l60 20-40 70 90-40z"], ["#16322f", "M0 540h1000v36H0z"], ["#7f9cc0", "M0 576h1000v224H0z"], ["#5d76a4", "M200 576h640L560 780z"]]), title: "First sun on the east face", place: "Glass lake", series: "High ground", alt: "A steep peak, lit red on one side, above a lake", details: shot("110 mm", "f/11", "1/15 s", "30 Sep 2024") },
  { ...draw(900, 900, ["#24355a", "#1a2542"], [["#e6b35c", "M60 90h60v70H60zM300 90h130v70H300zM660 230h60v70h-60zM180 370h60v70h-60zM540 370h130v70H540zM60 510h130v70H60zM420 650h60v70h-60zM780 650h60v70h-60z"], ["#7cc3d6", "M540 90h60v70h-60zM60 230h60v70H60zM780 370h60v70h-60zM300 650h60v70h-60z"], ["#0f1730", "M0 180h900v20H0zM0 320h900v20H0zM0 460h900v20H0zM0 600h900v20H0zM0 740h900v20H0z"]]), title: "Tower block, ten at night", place: "Ring road", series: "Concrete", alt: "Lit windows scattered over a dark tower block", details: shot("135 mm", "f/4", "1/30 s", "9 Jan 2026") },
  { ...draw(1400, 700, ["#4b8fc4", "#efd0c4"], [["#7b7fa8", "M0 330Q400 290 900 320T1400 310V360H0z"], ["#efdcd4", "M0 355h1400v345H0z"], ["#dcc3bd", "M0 440h1400v4H0zM0 540h1400v5H0zM700 355 200 700h8L704 355zM700 355l500 345h8L704 355z"]]), title: "Salt pan after rain", place: "High plain", series: "Dry country", alt: "A white salt flat running to pale mountains", details: shot("35 mm", "f/16", "1/30 s", "23 Mar 2025") },
];

export default function GalleryLightboxExample() {
  return <PhotoGallery photos={SAMPLE} title="Tidewater" linkFor={(p) => `https://example.com/photos/${p.title.toLowerCase().replace(/\W+/g, "-")}`} />;
}
