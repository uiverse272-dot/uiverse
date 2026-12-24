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

export const DAY = 864e5,
  LANE = 42;

export const day = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;

export const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/* s: first day, n: length in days, 0 for a milestone */
export type Row = Task & { s: number; n: number };

export const read = (t: Task): Row => ({ ...t, s: day(t.start), n: t.end === undefined ? 0 : Math.max(1, day(t.end) - day(t.start) + 1) });

/** Moves or stretches one task by whole days, then pushes later whatever waits for it. Tasks that stay put keep their identity. */
export function reschedule(tasks: Task[], id: string, by: number, stretch = false, earliest = -Infinity): Task[] {
  const rows = new Map(tasks.map((t) => [t.id, read(t)])),
    placed = new Map<string, boolean>();
  const hit = rows.get(id);
  if (!hit) return tasks;
  if (stretch && hit.n) hit.n = Math.max(1, hit.n + by);
  else hit.s = Math.max(earliest, hit.s + by);
  /* tasks may be listed in any order. False means still being placed: two tasks wait for each other, so that link is ignored */
  const place = (r: Row): boolean => {
    if (placed.has(r.id)) return placed.get(r.id)!;
    placed.set(r.id, false);
    const ends = (r.after ?? []).flatMap((a) => {
      const p = rows.get(a);
      return p && place(p) ? [p.s + p.n] : [];
    });
    if (ends.length) r.s = Math.max(r.n ? r.s : -Infinity, ...ends);
    placed.set(r.id, true);
    return true;
  };
  rows.forEach((r) => place(r));
  return tasks.map((t) => {
    const r = rows.get(t.id)!,
      start = iso(r.s),
      end = r.n ? iso(r.s + r.n - 1) : undefined;
    return start === t.start && end === t.end ? t : { ...t, start, end };
  });
}

/* the tasks that finish last, and back through every one that ends right where the next begins */
export function findChain(rows: Row[]) {
  const by = new Map(rows.map((r) => [r.id, r])),
    hot = new Set<string>(),
    finish = Math.max(...rows.map((r) => r.s + r.n));
  const back = (r: Row) => {
    if (hot.has(r.id)) return;
    hot.add(r.id);
    for (const a of r.after ?? []) {
      const p = by.get(a);
      if (p && p.s + p.n >= r.s) back(p);
    }
  };
  rows.filter((r) => r.s + r.n === finish).forEach(back);
  return hot;
}

export const words = {
  hint: "Drag a bar, or focus one and use the arrow keys",
  empty: "No tasks yet",
  undo: "Undo",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  today: "Today",
  finish: "Finish",
  days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
  range: (from: string, to: string) => (from === to ? from : `${from} to ${to}`),
  late: (n: number) => (n > 0 ? `${n} ${n === 1 ? "day" : "days"} late` : `${-n} ${n === -1 ? "day" : "days"} early`),
  after: (names: string[]) => `after ${names.join(" and ")}`,
  critical: "sets the finish date",
};
