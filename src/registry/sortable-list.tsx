"use client";

/**
 * Drag to reorder list. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SortableList label="Set list" items={songs} onChange={setSongs} getId={(s) => s.id} getName={(s) => s.title}>
 *     {(song, handle) => <div className="row">{song.title}{handle}</div>}
 *   </SortableList>
 *
 * Put `handle` where the grip should be. It works with a mouse, a finger or the keyboard (Space
 * lifts, arrows move, Space drops, Escape puts it back), and tells screen readers where the row is.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const css = `
.uv-sort { display: grid; margin: 0; padding: 0; list-style: none; }
.uv-sort > li { position: relative; user-select: none; -webkit-user-select: none; }
/* only while something is held: at the drop, rows change place and lose their shift in one frame */
.uv-sort[data-held] > li { transition: transform .22s cubic-bezier(.2, .8, .2, 1); }
.uv-sort > li[data-up] { z-index: 3; filter: drop-shadow(0 14px 18px #0007); }
.uv-sort[data-held="pointer"] > li[data-up] { transition: none; }
.uv-sort-grip { display: grid; place-items: center; width: 40px; height: 44px; margin: 0; padding: 0; border: 0; border-radius: 8px; background: none; color: inherit; opacity: .7; cursor: grab; touch-action: none; }
.uv-sort-grip:hover, .uv-sort-grip[aria-pressed="true"] { opacity: 1; }
.uv-sort-grip[aria-pressed="true"] { cursor: grabbing; color: var(--uv-accent, currentColor); }
.uv-sort-grip:focus-visible { outline: 2px solid var(--uv-accent, currentColor); }
.uv-sort-grip svg { width: 18px; stroke: currentColor; stroke-width: 3.6; stroke-linecap: round; }
.uv-sort-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .uv-sort > li { transition: none !important; } }
`;

/** `room` is the held row's height: how far the others move to let it in */
type Held = { from: number; to: number; shift: number; room: number; by: "pointer" | "key" };

export function SortableList<T>({
  items, onChange, getId, getName, children, label, gap = 6,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  getId: (item: T) => string | number;
  /** what a screen reader calls the row */
  getName: (item: T) => string;
  children: (item: T, handle: ReactNode, index: number) => ReactNode;
  label: string;
  gap?: number;
}) {
  const [held, setHeld] = useState<Held | null>(null);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const grab = useRef({ from: 0, start: 0, y: 0, rows: [] as { top: number; height: number }[] });
  const settle = useRef<{ index: number; top: number } | null>(null);

  function lift(from: number, by: Held["by"], y = 0) {
    const rows = [...list.current!.children].map((el) => ({ top: (el as HTMLElement).offsetTop, height: (el as HTMLElement).offsetHeight }));
    grab.current = { from, start: y - list.current!.getBoundingClientRect().top, y, rows };
    setHeld({ from, to: from, shift: 0, room: rows[from].height, by });
    setSaid(`Lifted ${getName(items[from])}. Arrows move it, Space drops it.`);
  }
  /* measured against the list, so it stays right while the page scrolls under it */
  function follow() {
    const { from, start, y, rows } = grab.current;
    const shift = y - list.current!.getBoundingClientRect().top - start;
    const top = rows[from].top + shift, bottom = top + rows[from].height;
    let to = from;
    rows.forEach((r, i) => {
      const middle = r.top + r.height / 2;
      if (i > from && bottom > middle) to = i;
      if (i < from && top < middle) to = Math.min(to, i);
    });
    setHeld((h) => h && { ...h, shift, to });
  }
  function step(to: number) {
    const { rows, from } = grab.current;
    if (to < 0 || to >= rows.length) return;
    const edge = to > from ? rows[to].top + rows[to].height - rows[from].height : rows[to].top;
    setHeld({ from, to, shift: edge - rows[from].top, room: rows[from].height, by: "key" });
    setSaid(`Number ${to + 1} of ${rows.length}`);
  }
  function drop(cancel = false) {
    if (!held) return;
    const { from } = held, to = cancel ? from : held.to;
    settle.current = { index: to, top: list.current!.children[from].getBoundingClientRect().top };
    setHeld(null);
    setSaid(cancel ? `${getName(items[from])} put back.` : `${getName(items[from])} is now number ${to + 1}.`);
    if (to === from) return;
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }

  /* after a drop the row glides from where you let go into its place */
  useLayoutEffect(() => {
    const s = settle.current;
    if (!s || held) return;
    settle.current = null;
    const el = list.current!.children[s.index];
    const d = s.top - el.getBoundingClientRect().top;
    if (d && !matchMedia("(prefers-reduced-motion: reduce)").matches) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 220, easing: "cubic-bezier(.2,.8,.2,1)" });
  });

  /* near the top or bottom of the window, the page scrolls along */
  const dragging = held?.by === "pointer";
  useEffect(() => {
    if (!dragging) return;
    let frame = 0;
    const edge = () => {
      const { y } = grab.current;
      const v = y < 60 ? y - 60 : y > innerHeight - 60 ? y - innerHeight + 60 : 0;
      if (v) { scrollBy(0, v / 6); follow(); }
      frame = requestAnimationFrame(edge);
    };
    frame = requestAnimationFrame(edge);
    return () => cancelAnimationFrame(frame);
  }, [dragging]);

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (held) drop(); else lift(i, "key"); }
    else if (e.key === "Escape" && held) drop(true);
    else if (d) {
      e.preventDefault();
      if (held) step(held.to + d);
      else list.current!.querySelectorAll<HTMLElement>(".uv-sort-grip")[(i + d + items.length) % items.length].focus();
    }
  }
  const moved = (i: number) => {
    if (!held) return undefined;
    if (i === held.from) return `translateY(${held.shift}px)`;
    if (i > held.from && i <= held.to) return `translateY(${-held.room - gap}px)`;
    if (i < held.from && i >= held.to) return `translateY(${held.room + gap}px)`;
  };

  return (
    <>
      <style href="uv-sortable-list" precedence="medium">{css}</style>
      <ol ref={list} className="uv-sort" aria-label={label} data-held={held?.by} style={{ gap, position: "relative" }}>
        {items.map((item, i) => {
          const up = held?.from === i;
          const handle = (
            <button
              type="button" className="uv-sort-grip" aria-label={`Move ${getName(item)}`} aria-pressed={up}
              onPointerDown={(e) => { if (e.button || held) return; e.currentTarget.setPointerCapture(e.pointerId); lift(i, "pointer", e.clientY); }}
              onPointerMove={(e) => { if (up && dragging) { grab.current.y = e.clientY; follow(); } }}
              onPointerUp={() => dragging && drop()}
              onPointerCancel={() => dragging && drop(true)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onBlur={() => up && !dragging && drop(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" /></svg>
            </button>
          );
          return <li key={getId(item)} data-up={up || undefined} style={{ transform: moved(i) }}>{children(item, handle, i)}</li>;
        })}
      </ol>
      <span role="status" className="uv-sort-say">{said}</span>
    </>
  );
}

const songs = [
  { title: "Slow Harbour", artist: "Neon Kites", secs: 254, color: "#f28f79" },
  { title: "Paper Lanterns", artist: "Ama Reyes", secs: 198, color: "#ffcf8f" },
  { title: "Run the Tide", artist: "Low Season", secs: 221, color: "#7fb5b0" },
  { title: "Copper Sun", artist: "The Ferrymen", secs: 305, color: "#e8674f" },
  { title: "Glass Elevator", artist: "Mira Volk", secs: 187, color: "#b896d8" },
];
const time = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function SortableListExample() {
  const [set, setSet] = useState(songs);
  const [past, setPast] = useState<(typeof songs)[]>([]);
  return (
    <div style={{ "--uv-accent": "#ffb27a", maxWidth: 560, padding: 22, borderRadius: 16, background: "radial-gradient(90% 70% at 80% 0, #5b1d33, transparent), #2c0f18", color: "#ffeadc", font: '15px/1.3 "Futura", "Century Gothic", "Trebuchet MS", system-ui, sans-serif' } as React.CSSProperties}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 14 }}>
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 500 }}>Saturday set</h2>
        <button type="button" disabled={!past.length} onClick={() => { setSet(past[past.length - 1]); setPast(past.slice(0, -1)); }} style={{ border: 0, background: "none", color: "inherit", font: "inherit", textDecoration: "underline", opacity: past.length ? 1 : 0.4 }}>Undo</button>
      </div>
      <SortableList label="Saturday set" items={set} onChange={(next) => { setPast([...past, set]); setSet(next); }} getId={(s) => s.title} getName={(s) => s.title}>
        {(s, handle, i) => (
          <div style={{ display: "grid", gridTemplateColumns: "44px minmax(0, 1fr) auto 40px", gap: 12, alignItems: "center", height: 60, padding: "0 6px 0 12px", borderRadius: 10, background: "#3e1824" }}>
            <span aria-hidden="true" style={{ display: "grid", placeItems: "center", height: 44, borderRadius: 6, background: s.color, color: "#2c0f18", fontSize: 18 }}>{i + 1}</span>
            <span><b style={{ display: "block", fontWeight: 500 }}>{s.title}</b><span style={{ color: "#cf9f9d", fontSize: 14 }}>{s.artist}</span></span>
            <span style={{ color: "#cf9f9d", fontSize: 14 }}>{time(s.secs)}</span>
            {handle}
          </div>
        )}
      </SortableList>
    </div>
  );
}
