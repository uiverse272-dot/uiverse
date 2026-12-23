"use client";

/**
 * Habit heatmap. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <HabitHeatmap today="2026-12-06" habits={[{ id: "run", name: "Run", unit: "km", log: { "2026-12-05": { value: 8, note: "Hills" } } }]}
 *     onLog={async (habit, day, entry) => { await save(habit, day, entry); reload(); }} />
 *
 * A year of a habit, one square a day. `onLog` gets a new entry, or null for a cleared day; put it into `log`
 * yourself. If it throws, the message shows in the editor. Without `onLog` the year is read only.
 * Days are plain "YYYY-MM-DD", never local times. A value of 0 counts as not logged.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

const css = `
.uv-habit, .uv-habit * { box-sizing: border-box; }
.uv-habit { --_bg: var(--uv-surface, #131518); --_ink: var(--uv-ink, #eceef0); --_soft: color-mix(in srgb, var(--_ink) 66%, var(--_bg)); --_cell: color-mix(in srgb, var(--_ink) 7%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 12%, var(--_bg)); --_edge: color-mix(in srgb, var(--_ink) 24%, var(--_bg)); --_on: var(--uv-on, #131518); --_away: repeating-linear-gradient(135deg, var(--_edge) 0 1px, transparent 1px 4px); container-type: inline-size; position: relative; color: var(--_ink); font-size: 14px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.uv-habit-in { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; padding: 24px; border-radius: var(--uv-radius, 16px); background: var(--_bg); }
.uv-habit button, .uv-habit input, .uv-habit select { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.uv-habit button, .uv-habit select { cursor: pointer; }
.uv-habit :focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-habit svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-habit-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.uv-habit-pick { display: flex; flex-wrap: wrap; min-width: 0; margin: 0; padding: 3px; border: 1px solid var(--_line); border-radius: 8px; }
.uv-habit-pick label { position: relative; display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-radius: 5px; color: var(--_soft); white-space: nowrap; cursor: pointer; transition: background .2s, color .15s; }
.uv-habit-pick label:hover, .uv-habit-pick label:has(:checked) { color: var(--_ink); }
.uv-habit-pick label:has(:checked) { background: var(--_line); }
.uv-habit-pick label:has(:checked) svg { color: var(--l4); }
.uv-habit-pick label:has(:focus-visible) { outline: 2px solid var(--_ink); outline-offset: 1px; }
.uv-habit-pick input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-habit-act { display: flex; gap: 8px; margin-inline-start: auto; }
.uv-habit .uv-habit-act select { height: 40px; padding: 0 10px; border: 1px solid var(--_line); border-radius: 8px; background: var(--_bg); }
.uv-habit .uv-habit-go { min-height: 40px; padding: 0 16px; border-radius: 8px; background: var(--l4); color: var(--_on); font-weight: 500; transition: background .25s; }
.uv-habit-figs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px 0; }
.uv-habit-figs > * { display: block; min-width: 0; text-align: start; }
.uv-habit .uv-habit-figs > :not(:first-child) { padding-inline-start: 16px; border-inline-start: 1px solid var(--_line); }
.uv-habit-figs span { display: block; overflow: hidden; color: var(--_soft); font-size: 13px; text-overflow: ellipsis; white-space: nowrap; }
.uv-habit-figs b { display: block; margin-top: 4px; font-size: 32px; font-weight: 500; line-height: 40px; letter-spacing: -.02em; white-space: nowrap; }
.uv-habit-figs small { color: var(--_soft); font-size: 14px; font-weight: 400; letter-spacing: 0; }
.uv-habit-figs button span:first-child { text-decoration: underline dotted; text-underline-offset: 4px; }
.uv-habit-figs button[aria-pressed="true"] span:first-child { color: var(--l4); }
.uv-habit-scroll { overflow-x: auto; margin: -4px; padding: 4px; scrollbar-width: none; scroll-padding-inline: 48px 8px; }
.uv-habit-plot { display: grid; grid-template-columns: 34px minmax(0, 1fr); row-gap: 8px; }
.uv-habit-cols { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 2px; color: var(--_soft); font-size: 12px; line-height: 16px; white-space: nowrap; }
.uv-habit-plot > .uv-habit-cols { grid-column: 2; }
.uv-habit-week { position: sticky; inset-inline-start: -4px; z-index: 3; display: grid; grid-template-rows: repeat(7, minmax(0, 1fr)); gap: 2px; align-items: center; margin-inline-start: -4px; padding-inline-start: 4px; background: var(--_bg); color: var(--_soft); font-size: 12px; line-height: 1; }
.uv-habit .uv-habit-day { aspect-ratio: 1; border-radius: 3px; background: var(--c, var(--_cell)); touch-action: manipulation; transition: background-color .22s ease-out calc(var(--w) * 5ms), opacity .15s; }
.uv-habit .uv-habit-day[data-away] { background: var(--_away), var(--_cell); }
.uv-habit .uv-habit-day[aria-disabled] { background: none; box-shadow: inset 0 0 0 1px var(--_cell); cursor: default; }
.uv-habit-day[aria-current] { box-shadow: 0 0 0 1px var(--_ink); }
.uv-habit-day[data-off] { opacity: .22; }
.uv-habit-day:focus-visible, .uv-habit-day[data-open] { position: relative; z-index: 2; outline: 2px solid var(--_ink); outline-offset: 1px; }
.uv-habit-day[data-pop] { transition-delay: 0s; animation: uv-habit-pop .28s cubic-bezier(.2, .7, .2, 1); }
@keyframes uv-habit-pop { from { transform: scale(1.5); } }
.uv-habit-under { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 16px; margin-top: 8px; padding-inline-start: 34px; color: var(--_soft); font-size: 12px; }
.uv-habit-under div { display: flex; align-items: center; margin-inline-start: auto; }
.uv-habit-under i { display: block; width: 14px; height: 14px; border-radius: 3px; background: var(--c, var(--_cell)); transition: scale .15s; }
.uv-habit-under button { display: grid; place-items: center; width: 24px; height: 24px; margin-inline: -4px; border-radius: 4px; }
.uv-habit-under button:is(:hover, [aria-pressed="true"]) i { scale: 1.25; }
.uv-habit-under span { margin-inline: 6px; }
.uv-habit-under i[data-away] { margin-inline-start: 10px; background: var(--_away), var(--_cell); }
.uv-habit-sums { padding-top: 16px; border-top: 1px solid var(--_line); }
.uv-habit-sums p { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px 16px; margin: 0 0 8px; padding-inline-start: 34px; color: var(--_soft); font-size: 13px; }
.uv-habit-sums p b { color: var(--_ink); font-weight: 500; }
.uv-habit-sums > .uv-habit-cols { margin-inline-start: 34px; background: linear-gradient(var(--_line), var(--_line)) 0 88px / 100% 1px no-repeat; }
.uv-habit-month { min-width: 0; border-radius: 4px; }
.uv-habit-month > span { position: relative; display: block; height: 88px; margin-bottom: 3px; }
.uv-habit-month i { position: absolute; bottom: 0; left: 50%; width: min(32px, 72%); height: var(--h); border-radius: 4px 4px 0 0; background: var(--l3); transform: translateX(-50%); transition: height .28s, background-color .25s, opacity .15s; }
.uv-habit-month b { position: absolute; bottom: calc(var(--h) + 2px); left: 50%; color: var(--_ink); font-weight: 400; transform: translateX(-50%); opacity: 0; }
.uv-habit-month[data-peak] b { opacity: 1; }
[data-month] > .uv-habit-month i { opacity: .32; }
[data-month] > .uv-habit-month b { opacity: 0; }
[data-month] > .uv-habit-month[data-at] :is(i, b) { opacity: 1; }
.uv-habit-month[data-at] { color: var(--_ink); }
.uv-habit-month:disabled { cursor: default; }
.uv-habit-tip { position: absolute; z-index: 4; width: max-content; max-width: min(256px, 100%); padding: 8px 12px; border-radius: 8px; background: #f2f3f4; color: #16181b; font-size: 13px; box-shadow: 0 8px 24px -8px #0009; pointer-events: none; }
.uv-habit-tip > * { display: block; }
.uv-habit-tip small { color: #535a62; font-size: 12px; }
.uv-habit-tip b { font-size: 16px; font-weight: 500; }
.uv-habit-ed { position: fixed; inset: auto; width: 296px; max-width: calc(100vw - 16px); margin: 0; padding: 16px; border: 1px solid var(--_edge); border-radius: 12px; background: color-mix(in srgb, var(--_ink) 4%, var(--_bg)); color: var(--_ink); box-shadow: 0 16px 40px -16px #000c; }
.uv-habit-ed::backdrop { background: none; }
.uv-habit-ed h2 { margin: 0; font-size: 14px; font-weight: 500; }
.uv-habit-ed label { display: block; margin-top: 12px; color: var(--_soft); font-size: 13px; }
.uv-habit-ed input { width: 100%; min-width: 0; }
.uv-habit .uv-habit-ed :is(input, .uv-habit-step) { height: 40px; margin-top: 4px; border: 1px solid var(--_edge); border-radius: 8px; background: var(--_bg); color: var(--_ink); text-align: start; }
.uv-habit .uv-habit-ed input { padding: 0 12px; font-size: 16px; }
.uv-habit .uv-habit-ed .uv-habit-step { flex: none; width: 40px; text-align: center; font-size: 18px; }
.uv-habit-ed input[type="number"] { appearance: textfield; }
.uv-habit-ed input::-webkit-inner-spin-button { display: none; }
.uv-habit .uv-habit-ed input[aria-invalid="true"] { border-color: #ff9c8f; }
.uv-habit-row { display: flex; align-items: center; gap: 4px; }
.uv-habit-ed p { margin: 4px 0 0; color: #ffb3a8; font-size: 12px; }
.uv-habit-ed p:empty { display: none; }
.uv-habit-row:last-child { gap: 12px; margin-top: 16px; }
.uv-habit-row:last-child :nth-last-child(2) { margin-inline-start: auto; }
.uv-habit-ed .uv-habit-row:last-child button { min-height: 36px; }
.uv-habit button:disabled { opacity: .6; }
.uv-habit-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container (max-width: 760px) {
  .uv-habit-in { padding: 16px; gap: 20px; }
  .uv-habit-plot { width: 1312px; }
  .uv-habit-under, .uv-habit-sums p { padding-inline-start: 0; }
  .uv-habit-under div { margin-inline-start: 0; }
  .uv-habit-under > span { display: none; }
  .uv-habit-sums > .uv-habit-cols { grid-template-columns: repeat(12, minmax(0, 1fr)); margin-inline-start: 0; font-size: 11px; }
  .uv-habit .uv-habit-month { grid-column: auto !important; }
}
@container (max-width: 560px) {
  .uv-habit-figs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .uv-habit .uv-habit-figs > :nth-child(3) { padding-inline-start: 0; border: 0; }
  .uv-habit-figs b { font-size: 26px; }
  .uv-habit-month { overflow-wrap: anywhere; }
}
@media (max-width: 560px) { .uv-habit-ed { inset: auto 0 0 !important; width: 100%; max-width: none; border-radius: 12px 12px 0 0; } }
@media (prefers-reduced-motion: reduce) { .uv-habit * { animation: none !important; transition: none !important; } }
`;

export type Entry = { value: number; note?: string };
export type Habit = {
  id: string;
  name: string;
  /** "km", "pages" */
  unit: string;
  /** for exactly one: "page" */
  unitOne?: string;
  /** by day, "YYYY-MM-DD" */
  log: Record<string, Entry>;
  /** where the 2nd, 3rd and 4th shade begin. Default: a quarter of the logged days in each */
  cuts?: [number, number, number];
  /** dark to light; the last one also colours the button */
  colors?: [string, string, string, string];
  icon?: ReactNode;
  /** what the − and + buttons add */
  step?: number;
  /** the most one day can hold */
  max?: number;
  /** days off, hatched in the grid. They still end a streak */
  away?: { from: string; to: string; note: string }[];
};

const words = {
  habit: "Habit", year: "Year", logToday: "Log today", editToday: "Edit today", current: "Current streak", total: "Total", logged: "Days logged", away: "Away or resting", nothing: "Nothing logged yet",
  notLogged: "Not logged", future: "Still to come", today: "today", start: "Log today to start one", less: "Less", more: "More", note: "Note", optional: "Optional", clear: "Clear day", cancel: "Cancel", save: "Save", saving: "Saving…",
  days: "Days of the year", hint: "Arrow keys move between days, Enter logs one", failed: "That did not save. Try again.",
  longest: (year: number) => `Longest in ${year}`, dayUnit: (n: number) => (n === 1 ? "day" : "days"),
  since: (date: string, open: boolean) => `since ${date}${open ? ", today open" : ""}`, range: (a: string, b: string) => (a === b ? a : `${a} to ${b}`),
  each: (amount: string) => `${amount} a logged day`, share: (of: number, percent: number) => `of ${of}, ${percent}%`,
  byMonth: (name: string) => `${name} by month`, best: (month: string, amount: string) => `Best month: ${month}, ${amount}`, onDays: (amount: string, n: number) => `${amount} on ${n} ${n === 1 ? "day" : "days"}`,
  level: (from: string, to: string | null) => (to ? `${from} to ${to}` : `${from} or more`),
  number: "Enter a number above 0", tooMuch: (max: string) => `The most one day can hold is ${max}`,
  saved: (day: string, amount: string | null, streak: number) => `${day} ${amount ? `logged, ${amount}` : "cleared"}. Current streak: ${streak} ${streak === 1 ? "day" : "days"}.`,
};
type Words = typeof words;

const DAY = 864e5, RAMP: Habit["colors"] = ["#542a18", "#93431d", "#d86a2b", "#ffae78"];
const ms = (day: string) => Date.parse(`${day}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const shift = (day: string, n: number) => iso(ms(day) + n * DAY);
const has = (log: Habit["log"], day: string) => (log[day]?.value ?? 0) > 0;

export function streaks(log: Habit["log"], today: string, year: number) {
  const open = !has(log, today), end = open ? shift(today, -1) : today;
  let n = 0;
  while (has(log, shift(end, -n))) n++;
  const current = { from: shift(end, 1 - n), to: end, n, open }, longest = { from: "", to: "", n: 0 };
  let run = 0;
  for (let day = `${year}-01-01`; day <= today && day <= `${year}-12-31`; day = shift(day, 1)) {
    run = has(log, day) ? run + 1 : 0;
    if (run > longest.n) Object.assign(longest, { from: shift(day, 1 - run), to: day, n: run });
  }
  return { current, longest };
}

/* on a phone the year scrolls sideways */
function bring(inside: Element | null, day: string) {
  const scroller = inside?.closest(".uv-habit")?.querySelector(".uv-habit-scroll");
  const box = scroller?.getBoundingClientRect(), s = scroller?.querySelector(`[data-day="${day}"]`)?.getBoundingClientRect();
  if (box && s) scroller!.scrollLeft += s.left + s.width / 2 - box.left - box.width / 2;
}

function quarters(log: Habit["log"]): [number, number, number] {
  const v = Object.values(log).map((e) => e.value).filter((n) => n > 0).sort((a, b) => a - b), at = (k: number) => v[Math.floor(v.length * k)] ?? 1;
  return [at(0.25), at(0.5), at(0.75)];
}

export function HabitHeatmap({
  habits, today, onLog, defaultHabit, weekStart = 1, locale = "en-GB", labels,
}: {
  /** at least one */
  habits: Habit[];
  /** "YYYY-MM-DD" */
  today: string;
  onLog?: (habit: string, day: string, entry: Entry | null) => void | Promise<void>;
  defaultHabit?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  locale?: string;
  labels?: Partial<Words>;
}) {
  const t = { ...words, ...labels }, id = useId();
  const [picked, setPicked] = useState(defaultHabit ?? habits[0].id);
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [cursor, setCursor] = useState(shift(today, -1));
  const [tip, setTip] = useState<{ day: string; x: number; y: number; side: number } | null>(null);
  /* what lights up while the rest dims: "current", "longest", "level 2" or "month 5" */
  const [held, setHeld] = useState("");
  const [over, setOver] = useState("");
  const [editing, setEditing] = useState("");
  const [popped, setPopped] = useState("");
  const [said, setSaid] = useState<{ day: string; amount: string | null } | null>(null);
  const root = useRef<HTMLElement>(null);

  const habit = habits.find((h) => h.id === picked) ?? habits[0], { log } = habit;
  const cuts = habit.cuts ?? quarters(log), colors = habit.colors ?? RAMP!;
  const level = (v: number) => 1 + cuts.filter((c) => v >= c).length;
  const text = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o }).format(ms(day));
  const number = (v: number, digits = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(v);
  const amount = (v: number, digits?: number) => `${number(v, digits)} ${v === 1 ? habit.unitOne ?? habit.unit : habit.unit}`;
  const brief = (day: string) => text(day, { day: "numeric", month: "short" });
  /* two parts, because browsers and Node do not agree on the comma between them */
  const weekday = new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long" }), date = new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  const full = (day: string) => `${weekday.format(ms(day))} ${date.format(ms(day))}`;

  /* the year */
  const first = `${year}-01-01`, last = `${year}-12-31`, lead = (new Date(ms(first)).getUTCDay() - weekStart + 7) % 7;
  const count = (ms(last) - ms(first)) / DAY + 1, days = Array.from({ length: count }, (_, i) => shift(first, i));
  const week = (day: string) => Math.floor(((ms(day) - ms(first)) / DAY + lead) / 7);
  const cols = { "--cols": week(last) + 1 } as CSSProperties;
  const thisYear = Number(today.slice(0, 4)), oldest = Math.min(thisYear, ...habits.flatMap((h) => Object.keys(h.log).map((d) => Number(d.slice(0, 4)))));
  const stop = cursor.startsWith(`${year}-`) ? cursor : last < today ? last : today;

  /* the figures */
  const done = days.filter((d) => d <= today && has(log, d)), total = done.reduce((s, d) => s + log[d].value, 0);
  const passed = Math.max(1, days.filter((d) => d <= today).length);
  const { current, longest } = streaks(log, today, year);
  const months = Array.from({ length: 12 }, (_, m) => {
    const from = iso(Date.UTC(year, m, 1)), to = iso(Date.UTC(year, m + 1, 0)), hit = done.filter((d) => d >= from && d <= to);
    return { from, to, n: hit.length, sum: hit.reduce((s, d) => s + log[d].value, 0), name: text(from, { month: "long" }), short: text(from, { month: "short" }) };
  });
  const top = Math.max(...months.map((m) => m.sum)), peak = months.findIndex((m) => m.sum === top);
  const whole = (v: number) => (v >= 100 ? 0 : 2);

  const lit = over || held, [kind, nth] = lit.split(" ");
  const inside = (d: string) => (kind === "level" ? has(log, d) && level(log[d].value) === Number(nth) : kind === "month" ? Number(d.slice(5, 7)) - 1 === Number(nth) : kind === "current" ? d >= current.from && d <= current.to : d >= longest.from && d <= longest.to);
  const month = kind === "month" ? Number(nth) : tip ? Number(tip.day.slice(5, 7)) - 1 : null;
  const away = (d: string) => (has(log, d) ? undefined : habit.away?.find((a) => d >= a.from && d <= a.to));
  const about = (d: string) => (d > today ? t.future : has(log, d) ? amount(log[d].value) : away(d)?.note ?? t.notLogged);

  const square = (d: string) => root.current?.querySelector<HTMLElement>(`[data-day="${d}"]`);
  useEffect(() => bring(root.current, today), [today, year]);

  function show(d: string) {
    const box = root.current!.getBoundingClientRect(), s = square(d)!.getBoundingClientRect(), x = s.left + s.width / 2 - box.left;
    setTip({ day: d, x, y: box.bottom - s.top + 8, side: (x / box.width) * 100 });
  }
  const press = (key: string, day: string, from: Element) => { setHeld(held === key ? "" : key); setOver(""); if (held !== key && day) bring(from, day); };
  /* hovering previews what pressing keeps */
  const light = (key: string, day = "") => ({ "aria-pressed": held === key, onClick: (e: React.MouseEvent) => press(key, day, e.currentTarget), onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setOver(key), onPointerLeave: () => setOver("") });
  const reset = () => { setHeld(""); setOver(""); setTip(null); setPopped(""); };

  function onDayKey(e: KeyboardEvent<HTMLElement>) {
    const from = (e.target as HTMLElement).dataset.day;
    if (!from) return;
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1, m = months[Number(from.slice(5, 7)) - 1];
    const step = { ArrowLeft: -7 * flip, ArrowRight: 7 * flip, ArrowUp: -1, ArrowDown: 1 }[e.key];
    let to = step ? shift(from, step) : e.key === "Home" ? m.from : e.key === "End" ? m.to : "";
    if (!to) return;
    e.preventDefault();
    if (to > today) to = e.key === "End" ? today : from;
    if (to < first || to > last) return;
    setCursor(to);
    square(to)?.focus();
  }
  async function save(day: string, entry: Entry | null) {
    await onLog?.(habit.id, day, entry);
    setEditing("");
    setPopped(day);
    setSaid({ day, amount: entry && amount(entry.value) });
  }

  const vars = Object.fromEntries(colors.map((c, i) => [`--l${i + 1}`, c])) as CSSProperties;
  return (
    <section className="uv-habit" ref={root} aria-label={habit.name} style={vars} onKeyDown={(e) => { if (e.key === "Escape" && !editing) { setTip(null); setHeld(""); } }}>
      <style href="uv-habit-heatmap" precedence="medium">{css}</style>
      <div className="uv-habit-in">
        <div className="uv-habit-top">
          {habits.length > 1 ? (
            <fieldset className="uv-habit-pick">
              <legend className="uv-habit-sr">{t.habit}</legend>
              {habits.map((h) => <label key={h.id}><input type="radio" name={`${id}-habit`} checked={h === habit} onChange={() => { setPicked(h.id); reset(); }} />{h.icon}{h.name}</label>)}
            </fieldset>
          ) : null}
          <div className="uv-habit-act">
            {oldest < thisYear ? <select aria-label={t.year} value={year} onChange={(e) => { setYear(Number(e.target.value)); reset(); }}>{Array.from({ length: thisYear - oldest + 1 }, (_, i) => <option key={i}>{thisYear - i}</option>)}</select> : null}
            {onLog ? <button type="button" className="uv-habit-go" onClick={() => { setYear(thisYear); setCursor(today); setEditing(today); }}>{has(log, today) ? t.editToday : t.logToday}</button> : null}
          </div>
        </div>

        <div className="uv-habit-figs">
          <button type="button" {...light("current", current.n ? current.from : "")}><span>{t.current}</span><b><bdi>{current.n} <small>{t.dayUnit(current.n)}</small></bdi></b><span><bdi>{current.n ? t.since(brief(current.from), current.open) : t.start}</bdi></span></button>
          <button type="button" {...light("longest", longest.from)}><span>{t.longest(year)}</span><b><bdi>{longest.n} <small>{t.dayUnit(longest.n)}</small></bdi></b><span><bdi>{longest.n ? t.range(brief(longest.from), brief(longest.to)) : t.nothing}</bdi></span></button>
          <div><span>{t.total}</span><b><bdi>{number(total, whole(total))} <small>{habit.unit}</small></bdi></b><span><bdi>{done.length ? t.each(amount(total / done.length, 1)) : t.nothing}</bdi></span></div>
          <div><span>{t.logged}</span><b>{done.length}</b><span>{t.share(passed, Math.round((done.length / passed) * 100))}</span></div>
        </div>

        <div>
          <div className="uv-habit-scroll" onScroll={() => tip && setTip(null)}>
            <div className="uv-habit-plot">
              <div className="uv-habit-cols" style={cols} aria-hidden="true">{months.map((m) => <span key={m.from} style={{ gridColumn: `${week(m.from) + 1} / span 3` }}>{m.short}</span>)}</div>
              <div className="uv-habit-week" aria-hidden="true">{days.slice(0, 7).map((_, i) => <span key={i}>{i % 2 || i > 4 ? "" : text(iso(Date.UTC(2023, 0, 1 + weekStart + i)), { weekday: "short" })}</span>)}</div>
              <div
                className="uv-habit-cols" style={cols} role="group" aria-label={t.days} aria-describedby={`${id}-hint`} onKeyDown={onDayKey} onPointerLeave={() => setTip(null)} onBlur={() => setTip(null)}
                onPointerOver={(e) => { const d = (e.target as HTMLElement).dataset.day; if (d && e.pointerType === "mouse") show(d); }}
                onFocus={(e) => { if (e.target.matches(":focus-visible") && !editing) show(e.target.dataset.day!); }}
                onClick={(e) => { const d = (e.target as HTMLElement).dataset.day; if (!d || d > today) return; setCursor(d); if (onLog) { setTip(null); setEditing(d); } else show(d); }}
              >
                {days.map((d) => {
                  const e = d <= today && has(log, d) ? log[d] : null, w = week(d);
                  return (
                    <button
                      key={d.slice(5)} type="button" className="uv-habit-day" data-day={d} tabIndex={d === stop ? 0 : -1} aria-current={d === today ? "date" : undefined} aria-disabled={d > today || undefined}
                      aria-label={[full(d), about(d), e?.note].filter(Boolean).join(", ")} data-away={(d <= today && away(d) && true) || undefined} data-off={(lit && !inside(d)) || undefined} data-open={d === editing || undefined} data-pop={d === popped || undefined}
                      style={{ gridColumn: w + 1, gridRow: ((ms(d) - ms(first)) / DAY + lead) % 7 + 1, "--w": w, ...(e ? { "--c": `var(--l${level(e.value)})` } : {}) } as CSSProperties}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          <div className="uv-habit-under">
            <span id={`${id}-hint`}>{t.hint}</span>
            <div>
              <span>0</span><i />
              {[0, ...cuts].map((c, i) => { const name = t.level(amount(c), i < 3 ? number(cuts[i]) : null); return <button key={i} type="button" {...light(`level ${i + 1}`)} aria-label={name} title={name}><i style={{ "--c": `var(--l${i + 1})` } as CSSProperties} /></button>; })}
              <span>{number(cuts[2])}+ {habit.unit}</span>
              {habit.away?.length ? <><i data-away="" /><span>{t.away}</span></> : null}
            </div>
          </div>
        </div>

        <div className="uv-habit-sums">
          <p><b>{t.byMonth(habit.name)}</b><span>{!top ? t.nothing : month === null ? t.best(months[peak].name, amount(top, whole(top))) : `${months[month].name}: ${months[month].n ? t.onDays(amount(months[month].sum, whole(months[month].sum)), months[month].n) : t.nothing}`}</span></p>
          {/* each bar stands under its own weeks */}
          <div className="uv-habit-cols" style={cols} data-month={month ?? undefined}>
            {months.map((m, i) => (
              <button
                key={i} type="button" className="uv-habit-month" disabled={m.from > today} {...light(`month ${i}`, m.from)} data-at={i === month || undefined} data-peak={(top > 0 && i === peak) || undefined}
                aria-label={`${m.name}: ${m.from > today ? t.future : m.n ? t.onDays(amount(m.sum), m.n) : t.nothing}`} style={{ gridColumn: `${week(m.from) + 1} / ${week(m.to) + 1}`, "--h": `${m.sum ? Math.max(2, (m.sum / top) * 80) : 0}%` } as CSSProperties}
              >
                <span><i /><b>{m.sum ? number(m.sum, whole(m.sum)) : ""}</b></span>{m.short}
              </button>
            ))}
          </div>
        </div>
      </div>

      {tip ? (
        <div className="uv-habit-tip" aria-hidden="true" style={{ left: tip.x, bottom: tip.y, transform: `translateX(-${tip.side}%)` }}>
          <small>{full(tip.day)}{tip.day === today ? `, ${t.today}` : ""}</small>
          {tip.day <= today && has(log, tip.day) ? <><b>{about(tip.day)}</b><span>{log[tip.day].note}</span></> : <span>{about(tip.day)}</span>}
        </div>
      ) : null}
      {editing ? <Editor key={editing} habit={habit} entry={has(log, editing) ? log[editing] : undefined} title={full(editing)} t={t} amount={amount} anchor={() => square(editing)} save={(entry) => save(editing, entry)} close={() => setEditing("")} /> : null}
      <div className="uv-habit-sr" aria-live="polite">{said ? t.saved(full(said.day), said.amount, current.n) : ""}</div>
    </section>
  );
}

function Editor({ habit, entry, title, t, amount, anchor, save, close }: {
  habit: Habit; entry?: Entry; title: string; t: Words; amount: (v: number) => string; anchor: () => HTMLElement | null | undefined; save: (entry: Entry | null) => Promise<void>; close: () => void;
}) {
  const id = useId(), { step = 1, max = Infinity } = habit;
  const [value, setValue] = useState(entry ? String(entry.value) : "");
  const [note, setNote] = useState(entry?.note ?? "");
  const [wrong, setWrong] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const find = useRef(anchor);

  useEffect(() => {
    const el = dialog.current!, day = find.current();
    const place = () => {
      if (!day) return;
      const b = day.getBoundingClientRect(), below = b.bottom + 8 + el.offsetHeight < innerHeight;
      el.style.left = `${Math.max(8, Math.min(b.left + b.width / 2 - el.offsetWidth / 2, innerWidth - el.offsetWidth - 8))}px`;
      el.style.top = `${below ? b.bottom + 8 : Math.max(8, b.top - el.offsetHeight - 8)}px`;
    };
    el.showModal();
    place();
    input.current?.select();
    addEventListener("resize", place);
    return () => { removeEventListener("resize", place); el.close(); day?.focus({ preventScroll: true }); };
  }, []);

  async function send(next: Entry | null) {
    if (busy) return;
    setBusy(true);
    try { await save(next); }
    catch (e) { setWrong(e instanceof Error && e.message ? e.message : t.failed); setBusy(false); }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const v = Number(value), bad = !(v > 0) || !Number.isFinite(v) ? t.number : v > max ? t.tooMuch(amount(max)) : "";
    setWrong(bad);
    if (bad) input.current?.select();
    else void send({ value: v, note: note.trim() || undefined });
  }
  const nudge = (by: number) => { setWrong(""); setValue(String(Number(Math.min(max, Math.max(step, (Number(value) || 0) + by)).toFixed(6)))); };

  return (
    <dialog ref={dialog} className="uv-habit-ed" aria-labelledby={`${id}-title`} onCancel={(e) => { e.preventDefault(); close(); }} onPointerDown={(e) => { const b = e.currentTarget.getBoundingClientRect(); if (e.target === e.currentTarget && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) close(); }}>
      <form noValidate onSubmit={submit}>
        <h2 id={`${id}-title`}>{title}</h2>
        <label htmlFor={`${id}-value`}>{habit.name} ({habit.unit})</label>
        <div className="uv-habit-row">
          <button type="button" className="uv-habit-step" aria-label={t.less} onClick={() => nudge(-step)}>−</button>
          <input ref={input} id={`${id}-value`} type="number" inputMode="decimal" step="any" value={value} aria-invalid={!!wrong} aria-describedby={`${id}-wrong`} onChange={(e) => { setValue(e.target.value); setWrong(""); }} />
          <button type="button" className="uv-habit-step" aria-label={t.more} onClick={() => nudge(step)}>+</button>
        </div>
        <p id={`${id}-wrong`} role="alert">{wrong}</p>
        <label>{t.note}<input value={note} maxLength={80} autoComplete="off" placeholder={t.optional} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="uv-habit-row">
          {entry ? <button type="button" disabled={busy} onClick={() => send(null)}>{t.clear}</button> : null}
          <button type="button" onClick={close}>{t.cancel}</button>
          <button type="submit" className="uv-habit-go" aria-disabled={busy}>{busy ? t.saving : t.save}</button>
        </div>
      </form>
    </dialog>
  );
}

/* ---- made-up logs: the same squares every time ---- */

const TODAY = "2026-12-06", holiday = { from: "2026-08-03", to: "2026-08-16", note: "On holiday, no log kept" };
function sample(seed: number, chance: number, streak: number, value: (weekday: number, roll: number) => number, notes: string[]): Habit["log"] {
  const log: Habit["log"] = {};
  for (let day = "2025-01-01", i = 0; day < TODAY; day = shift(day, 1), i++) {
    const roll = (((i + seed) * 7919) % 101) / 101, weekday = new Date(ms(day)).getUTCDay(), sure = day >= shift(TODAY, -streak) || (day >= "2026-02-24" && day <= "2026-03-24");
    if ((day >= holiday.from && day <= holiday.to) || day === shift(TODAY, -streak - 1)) continue;
    if (sure || roll < chance) log[day] = { value: value(weekday, ((i * 31 + seed) % 17) / 17), note: i % 6 === 2 ? notes[i % notes.length] : undefined };
  }
  return log;
}
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const start: Habit[] = [
  {
    id: "run", name: "Run", unit: "km", cuts: [5, 8, 12], step: 0.5, max: 120, away: [holiday, { from: "2026-01-19", to: "2026-01-28", note: "Calf strain, resting" }], icon: <Icon d="M3.5 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0" />,
    log: sample(3, 0.74, 9, (d, r) => Math.round((d === 0 ? 12.5 + r * 9 : [0, 3, 7, 5, 8, 3, 6][d] + r * 4) * 10) / 10, ["Easy pace along the canal", "Hills behind the reservoir", "Rain the whole way", "New shoes, felt good"]),
  },
  {
    id: "read", name: "Read", unit: "pages", unitOne: "page", step: 5, max: 1500, colors: ["#173c4b", "#1f6780", "#3198b2", "#8cd9e4"], away: [holiday], icon: <Icon d="M12 7c-2-1.6-4.6-2.2-8-2v13c3.4-.2 6 .4 8 2 2-1.6 4.6-2.2 8-2V5c-3.4-.2-6 .4-8 2zM12 7v13" />,
    log: sample(11, 0.86, 17, (d, r) => Math.round((d % 6 ? 10 : 38) + r * 44), ["Essays before bed", "Read on the train", "Fell asleep on page two"]),
  },
];

export default function HabitHeatmapExample() {
  const [habits, setHabits] = useState(start);
  return (
    <div style={{ fontFamily: '"Helvetica Neue", Arial, system-ui, sans-serif' }}>
      <HabitHeatmap
        habits={habits} today={TODAY}
        onLog={(id, day, entry) => setHabits((all) => all.map((h) => { if (h.id !== id) return h; const log = { ...h.log }; if (entry) log[day] = entry; else delete log[day]; return { ...h, log }; }))}
      />
    </div>
  );
}
