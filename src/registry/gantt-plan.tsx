"use client";

/**
 * Project timeline you can drag. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <GanttPlan title="Move" tasks={tasks} onChange={setTasks} today="2027-03-10" due="2027-03-29" />
 *
 * Drag a bar to move it or its end to stretch it: everything that waits for it moves too, and `onChange` gets
 * the new list once, when you let go. Arrow keys move a bar, Shift with arrows stretches it, Escape drops a drag.
 * Dates are plain "YYYY-MM-DD" days, never local times, so no time zone can shift them.
 * The chain of tasks that sets the finish date is marked with `--uv-accent`.
 */
import { useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

const css = `
.uv-gant, .uv-gant * { box-sizing: border-box; }
.uv-gant { --_a: var(--uv-accent, #c8371f); --_bg: var(--uv-surface, #f7f5f0); --_ink: var(--uv-ink, #22252a); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 11%, var(--_bg)); --_name: 150px; container-type: inline-size; display: flex; flex-direction: column; max-height: 100%; overflow: hidden; border-radius: var(--uv-radius, 0); background: var(--_bg); color: var(--_ink); font-size: 13px; line-height: 1.3; }
.uv-gant-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 6px 20px; padding: 18px 20px 14px; }
.uv-gant h2, .uv-gant p { margin: 0; }
.uv-gant h2 { font-size: 25px; font-weight: 500; line-height: 1.1; }
.uv-gant-head p { font-size: 16px; }
.uv-gant-head b { font-weight: 600; }
.uv-gant-head em { color: var(--_a); font-style: normal; }
.uv-gant-wrap { position: relative; flex: 0 1 auto; min-height: 0; overflow: auto; overscroll-behavior-x: contain; scroll-padding-inline: calc(var(--_name) + 8px) 8px; border-top: 1px solid var(--_ink); }
.uv-gant-board { position: relative; }
.uv-gant-days { position: sticky; top: 0; z-index: 5; height: 40px; border-bottom: 1px solid var(--_line); background: var(--_bg); }
.uv-gant-days::before { content: ""; position: sticky; inset-inline-start: 0; z-index: 1; display: block; width: var(--_name); height: 39px; background: var(--_bg); }
.uv-gant-days > * { position: absolute; top: 11px; inset-inline-start: calc(var(--_name) + var(--x)); padding-inline-start: 4px; white-space: nowrap; }
.uv-gant-days b { top: 9px; padding: 3px 7px; border-start-end-radius: 3px; border-end-end-radius: 3px; background: var(--_ink); color: var(--_bg); font-weight: 500; }
.uv-gant-now { position: absolute; inset-block: 0; inset-inline-start: calc(var(--_name) + var(--x)); z-index: 3; width: 1.5px; background: var(--_ink); pointer-events: none; }
.uv-gant svg { position: absolute; top: 40px; inset-inline-start: var(--_name); z-index: 1; max-width: none; fill: none; stroke: #8b8d90; stroke-width: 1.4; }
.uv-gant svg:dir(rtl) { transform: scaleX(-1); }
.uv-gant rect { fill: color-mix(in srgb, #b8a262 17%, var(--_bg)); stroke: none; }
.uv-gant path[data-hot] { stroke: var(--_a); stroke-width: 2; }
.uv-gant ul { margin: 0; padding: 0; list-style: none; }
.uv-gant li { position: relative; height: 42px; border-bottom: 1px solid var(--_line); }
.uv-gant-name { position: sticky; inset-inline-start: 0; z-index: 4; display: flex; flex-direction: column; justify-content: center; width: var(--_name); height: 42px; padding-inline: 20px 6px; border-bottom: 1px solid var(--_line); background: var(--_bg); font-size: 14px; line-height: 1.15; }
.uv-gant-name > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-gant small { color: var(--_soft); font-size: 12px; }
.uv-gant button { margin: 0; font: inherit; }
.uv-gant :focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-gant-bar { position: absolute; top: 8px; inset-inline-start: calc(var(--_name) + var(--x)); z-index: 2; width: var(--w); height: 26px; padding: 0 9px; overflow: hidden; border: 0; border-radius: 3px; background: var(--c); color: #fff; text-align: start; white-space: nowrap; cursor: grab; touch-action: pan-y; user-select: none; transition: inset-inline-start .22s cubic-bezier(.3, .8, .3, 1), width .22s; }
.uv-gant-bar::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: var(--p); background: #0000002e; }
.uv-gant-bar[data-hot] { box-shadow: inset 0 -4px var(--_a); }
.uv-gant-bar[data-held] { z-index: 3; box-shadow: 0 4px 12px #0003; cursor: grabbing; transition: none; }
.uv-gant-bar bdi { position: relative; }
.uv-gant-bar i { position: absolute; inset-block: 0; inset-inline-end: 0; width: 14px; max-width: 50%; cursor: ew-resize; }
.uv-gant-bar i::after { content: ""; position: absolute; inset-block: 0; inset-inline-end: 3px; width: 4px; border: solid #ffffffb0; border-width: 0 1px; }
.uv-gant .uv-gant-flag { position: absolute; top: 9px; inset-inline-start: calc(var(--_name) + var(--x) - 12px); z-index: 2; width: 24px; height: 24px; padding: 0; border: 0; background: none; transition: inset-inline-start .22s; }
.uv-gant-flag::before { content: ""; position: absolute; inset: 3px; background: var(--c); transform: rotate(45deg); }
.uv-gant-flag[data-hot]::before { background: var(--_a); }
button.uv-gant-flag { cursor: grab; touch-action: pan-y; }
.uv-gant-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 9px 20px; border-top: 1px solid var(--_line); }
.uv-gant-foot div { display: flex; flex: none; gap: 6px; }
.uv-gant-foot button { min-width: 34px; height: 34px; padding: 0 12px; border: 1px solid color-mix(in srgb, var(--_ink) 40%, var(--_bg)); border-radius: 4px; background: none; color: inherit; cursor: pointer; }
.uv-gant-foot button:hover { background: var(--_line); }
.uv-gant-foot button[aria-disabled="true"] { opacity: .45; background: none; cursor: default; }
@container (max-width: 600px) { .uv-gant-wrap { --_name: 118px; } .uv-gant-name { padding-inline-start: 12px; font-size: 13px; } .uv-gant-head, .uv-gant-foot { padding-inline: 12px; } }
@media (prefers-reduced-motion: reduce) { .uv-gant * { transition: none !important; } }
`;

export type Task = {
  id: string;
  name: string;
  who?: string;
  /** "YYYY-MM-DD" */
  start: string;
  /** the last day, included. Leave it out for a milestone */
  end?: string;
  /** 0 to 1 */
  done?: number;
  /** any CSS colour dark enough for white text */
  color?: string;
  /** ids that must finish first. A milestone with `after` always sits on the day after them */
  after?: string[];
};

const DAY = 864e5, LANE = 42;
const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/* s: first day, n: length in days, 0 for a milestone */
type Row = Task & { s: number; n: number };
const read = (t: Task): Row => ({ ...t, s: day(t.start), n: t.end === undefined ? 0 : Math.max(1, day(t.end) - day(t.start) + 1) });

/** Moves or stretches one task by whole days, then pushes later whatever waits for it. Tasks that stay put keep their identity. */
export function reschedule(tasks: Task[], id: string, by: number, stretch = false, earliest = -Infinity): Task[] {
  const rows = new Map(tasks.map((t) => [t.id, read(t)])), placed = new Map<string, boolean>();
  const hit = rows.get(id);
  if (!hit) return tasks;
  if (stretch && hit.n) hit.n = Math.max(1, hit.n + by);
  else hit.s = Math.max(earliest, hit.s + by);
  /* tasks may be listed in any order. False means still being placed: two tasks wait for each other, so that link is ignored */
  const place = (r: Row): boolean => {
    if (placed.has(r.id)) return placed.get(r.id)!;
    placed.set(r.id, false);
    const ends = (r.after ?? []).flatMap((a) => { const p = rows.get(a); return p && place(p) ? [p.s + p.n] : []; });
    if (ends.length) r.s = Math.max(r.n ? r.s : -Infinity, ...ends);
    placed.set(r.id, true);
    return true;
  };
  rows.forEach((r) => place(r));
  return tasks.map((t) => {
    const r = rows.get(t.id)!, start = iso(r.s), end = r.n ? iso(r.s + r.n - 1) : undefined;
    return start === t.start && end === t.end ? t : { ...t, start, end };
  });
}

/* the tasks that finish last, and back through every one that ends right where the next begins */
function findChain(rows: Row[]) {
  const by = new Map(rows.map((r) => [r.id, r])), hot = new Set<string>(), finish = Math.max(...rows.map((r) => r.s + r.n));
  const back = (r: Row) => {
    if (hot.has(r.id)) return;
    hot.add(r.id);
    for (const a of r.after ?? []) { const p = by.get(a); if (p && p.s + p.n >= r.s) back(p); }
  };
  rows.filter((r) => r.s + r.n === finish).forEach(back);
  return hot;
}

const words = {
  hint: "Drag a bar, or focus one and use the arrow keys", empty: "No tasks yet", undo: "Undo", zoomOut: "Zoom out", zoomIn: "Zoom in", today: "Today", finish: "Finish",
  days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
  range: (from: string, to: string) => (from === to ? from : `${from} to ${to}`),
  late: (n: number) => (n > 0 ? `${n} ${n === 1 ? "day" : "days"} late` : `${-n} ${n === -1 ? "day" : "days"} early`),
  after: (names: string[]) => `after ${names.join(" and ")}`,
  critical: "sets the finish date",
};

export function GanttPlan({
  tasks, onChange, title, today, due, from, dayWidth = 20, weekStart = 1, weekend = [6, 0], locale = "en-GB", labels,
}: {
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
  title?: string;
  today?: string;
  /** the finish you promised; the header says how late or early the plan is */
  due?: string;
  /** first day shown, and the earliest a task can start. Default: the start of the first task's week */
  from?: string;
  /** pixels a day takes before zooming */
  dayWidth?: number;
  /** 0 is Sunday, 1 Monday */
  weekStart?: number;
  weekend?: number[];
  locale?: string;
  labels?: Partial<typeof words>;
}) {
  const t = { ...words, ...labels };
  const [size, setSize] = useState(dayWidth);
  const [past, setPast] = useState<Task[][]>([]);
  const [said, setSaid] = useState("");
  const [drag, setDrag] = useState<{ id: string; x: number; flip: number; stretch: boolean; by: number } | null>(null);
  /* kept from the first render, so moving the first task later does not pull the calendar along */
  const [origin] = useState(() => Math.min(...tasks.map((k) => day(k.start))));

  const begins = Math.min(origin, ...tasks.map((k) => day(k.start)));
  const first = from ? day(from) : begins - ((new Date(begins * DAY).getUTCDay() - weekStart + 7) % 7);
  const shown = drag?.by ? reschedule(tasks, drag.id, drag.by, drag.stretch, first) : tasks;
  const rows = shown.map(read), byId = new Map(rows.map((r, i) => [r.id, { ...r, i }]));
  const hot = findChain(rows);
  const total = Math.max(42, Math.ceil((Math.max(first, ...rows.map((r) => r.s + r.n)) - first + 7) / 7) * 7);
  const finish = Math.max(...rows.map((r) => (r.n ? r.s + r.n - 1 : r.s)));
  const slip = due ? finish - day(due) : 0;
  const now = today ? day(today) - first : -1;

  const date = (n: number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(n * DAY);
  const when = (r: Row) => t.range(date(r.s), date(r.s + Math.max(0, r.n - 1)));
  const tell = (list: Task[], id: string) => { const r = read(list.find((k) => k.id === id)!); return `${r.name}: ${when(r)}`; };

  function commit(next: Task[], id: string) {
    setSaid(tell(next, id));
    if (next.every((k, i) => k === tasks[i])) return;
    setPast([...past.slice(-49), tasks]);
    onChange(next);
  }
  function undo() {
    const last = past.at(-1);
    if (!last) return;
    /* only the dates go back: a name or a task changed elsewhere in the meantime stays */
    const old = new Map(last.map((k) => [k.id, k]));
    setPast(past.slice(0, -1));
    setSaid("");
    onChange(tasks.map((k) => { const o = old.get(k.id); return o ? { ...k, start: o.start, end: o.end } : k; }));
  }

  /* shared by bars and by milestones that can move */
  const grip = (r: Row) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.button) return;
      e.currentTarget.focus(); /* Safari does not focus a clicked button */
      e.currentTarget.setPointerCapture(e.pointerId);
      const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
      setDrag({ id: r.id, x: e.clientX, flip, stretch: (e.target as Element).tagName === "I", by: 0 });
    },
    onPointerMove: (e: PointerEvent) => {
      if (!drag) return;
      const by = Math.round(((e.clientX - drag.x) * drag.flip) / size);
      if (by !== drag.by) setDrag({ ...drag, by });
    },
    onPointerUp: () => { if (drag?.by) commit(shown, r.id); setDrag(null); },
    onLostPointerCapture: () => setDrag(null),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "Escape" && drag) return setDrag(null);
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step || drag) return;
      e.preventDefault();
      commit(reschedule(tasks, r.id, getComputedStyle(e.currentTarget).direction === "rtl" ? -step : step, e.shiftKey, first), r.id);
    },
  });

  return (
    <div className="uv-gant" onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); } }}>
      <style href="uv-gantt-plan" precedence="medium">{css}</style>
      <div className="uv-gant-head">
        {title ? <h2>{title}</h2> : null}
        {rows.length ? <p aria-live="polite">{t.finish} <b><bdi>{date(finish)}</bdi></b>{slip ? <>, {slip > 0 ? <em>{t.late(slip)}</em> : t.late(slip)}</> : null}</p> : <p>{t.empty}</p>}
      </div>
      {rows.length ? (
        <div className="uv-gant-wrap">
          <div className="uv-gant-board" style={{ width: `calc(var(--_name) + ${total * size}px)` }}>
            <div className="uv-gant-days" aria-hidden="true">
              {Array.from({ length: total / 7 }, (_, w) => <span key={w} style={{ "--x": `${w * 7 * size}px` } as CSSProperties}><bdi>{date(first + w * 7)}</bdi></span>)}
              {now >= 0 && now < total ? <b style={{ "--x": `${(now + 0.5) * size}px` } as CSSProperties}>{t.today}</b> : null}
            </div>
            <svg width={total * size} height={rows.length * LANE} aria-hidden="true">
              {Array.from({ length: total }, (_, d) => (weekend.includes(new Date((first + d) * DAY).getUTCDay()) ? <rect key={d} x={d * size} width={size} height="100%" /> : null))}
              {rows.flatMap((r, i) => (r.after ?? []).map((a) => {
                const p = byId.get(a);
                if (!p || p.i === i) return null;
                const x1 = (p.s + p.n - first + (p.n ? 0 : 0.5)) * size, y1 = p.i * LANE + 20.5, x2 = r.n ? (r.s - first) * size : (r.s - first + 0.5) * size - 12;
                return <path key={`${a} ${r.id}`} data-hot={(hot.has(a) && hot.has(r.id) && p.s + p.n >= r.s) || undefined} d={`M${x1} ${y1}h6V${y1 + (i > p.i ? 21 : -21)}H${x2 - 7}V${i * LANE + 20.5}h7`} />;
              }))}
            </svg>
            {now >= 0 && now < total ? <div className="uv-gant-now" style={{ "--x": `${(now + 0.5) * size}px` } as CSSProperties} /> : null}
            <ul>
              {rows.map((r) => {
                const waits = (r.after ?? []).flatMap((a) => byId.get(a)?.name ?? []);
                const label = [r.name, r.who, when(r), r.n && t.days(r.n), waits.length && t.after(waits), hot.has(r.id) && t.critical].filter(Boolean).join(", ");
                const look = {
                  "data-hot": hot.has(r.id) || undefined, "data-held": drag?.id === r.id || undefined, "aria-label": label,
                  style: { "--x": `${(r.s - first + (r.n ? 0 : 0.5)) * size}px`, "--w": `${r.n * size}px`, "--p": `${(r.done ?? 0) * 100}%`, "--c": r.color ?? "#2f5f86" } as CSSProperties,
                };
                return (
                  <li key={r.id}>
                    <div className="uv-gant-name"><span title={r.name}>{r.name}</span>{r.who ? <small>{r.who}</small> : null}</div>
                    {r.n ? <button type="button" className="uv-gant-bar" {...look} {...grip(r)}><bdi>{t.days(r.n)}</bdi><i /></button>
                      : waits.length ? <span role="img" className="uv-gant-flag" {...look} />
                      : <button type="button" className="uv-gant-flag" {...look} {...grip(r)} />}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}
      <div className="uv-gant-foot">
        <span aria-live="polite">{(drag?.by ? tell(shown, drag.id) : said) || t.hint}</span>
        <div>
          <button type="button" aria-disabled={!past.length} onClick={undo}>{t.undo}</button>
          <button type="button" aria-label={t.zoomOut} onClick={() => setSize(Math.max(14, size - 5))}>−</button>
          <button type="button" aria-label={t.zoomIn} onClick={() => setSize(Math.min(48, size + 5))}>+</button>
        </div>
      </div>
    </div>
  );
}

/* a made-up project */
const sample: Task[] = [
  { id: "strip", name: "Strip the floor", who: "Dara", start: "2027-03-01", end: "2027-03-05", done: 1, color: "#4d6b57" },
  { id: "wire", name: "Rewire", who: "Milo", start: "2027-03-06", end: "2027-03-11", done: 0.7, color: "#4d6b57", after: ["strip"] },
  { id: "draw", name: "Draw the shelves", who: "Inès", start: "2027-03-03", end: "2027-03-08", done: 1 },
  { id: "build", name: "Build the shelves", who: "Inès", start: "2027-03-09", end: "2027-03-18", done: 0.15, after: ["draw"] },
  { id: "paint", name: "Plaster and paint", who: "Dara", start: "2027-03-12", end: "2027-03-17", color: "#4d6b57", after: ["wire"] },
  { id: "fit", name: "Fit the shelves", who: "Milo", start: "2027-03-19", end: "2027-03-23", after: ["build", "paint"] },
  { id: "sort", name: "Sort 4,000 books", who: "Everyone", start: "2027-03-15", end: "2027-03-22", color: "#8a5a2b" },
  { id: "fill", name: "Fill the shelves", who: "Everyone", start: "2027-03-24", end: "2027-03-28", color: "#8a5a2b", after: ["fit", "sort"] },
  { id: "open", name: "Doors open", start: "2027-03-29", after: ["fill"] },
];

export default function GanttPlanExample() {
  const [tasks, setTasks] = useState(sample);
  return (
    <div style={{ fontFamily: '"Gill Sans", "Trebuchet MS", system-ui, sans-serif' }}>
      <GanttPlan title="Opening the reading room" tasks={tasks} onChange={setTasks} today="2027-03-10" due="2027-03-29" labels={{ finish: "Opens" }} />
    </div>
  );
}
