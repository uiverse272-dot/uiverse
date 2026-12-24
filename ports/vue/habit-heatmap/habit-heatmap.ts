import type { Habit } from "./types";

export type Entry = { value: number; note?: string };

export const words = {
  habit: "Habit",
  year: "Year",
  logToday: "Log today",
  editToday: "Edit today",
  current: "Current streak",
  total: "Total",
  logged: "Days logged",
  away: "Away or resting",
  nothing: "Nothing logged yet",
  notLogged: "Not logged",
  future: "Still to come",
  today: "today",
  start: "Log today to start one",
  less: "Less",
  more: "More",
  note: "Note",
  optional: "Optional",
  clear: "Clear day",
  cancel: "Cancel",
  save: "Save",
  saving: "Saving…",
  days: "Days of the year",
  hint: "Arrow keys move between days, Enter logs one",
  failed: "That did not save. Try again.",
  longest: (year: number) => `Longest in ${year}`,
  dayUnit: (n: number) => (n === 1 ? "day" : "days"),
  since: (date: string, open: boolean) => `since ${date}${open ? ", today open" : ""}`,
  range: (a: string, b: string) => (a === b ? a : `${a} to ${b}`),
  each: (amount: string) => `${amount} a logged day`,
  share: (of: number, percent: number) => `of ${of}, ${percent}%`,
  byMonth: (name: string) => `${name} by month`,
  best: (month: string, amount: string) => `Best month: ${month}, ${amount}`,
  onDays: (amount: string, n: number) => `${amount} on ${n} ${n === 1 ? "day" : "days"}`,
  level: (from: string, to: string | null) => (to ? `${from} to ${to}` : `${from} or more`),
  number: "Enter a number above 0",
  tooMuch: (max: string) => `The most one day can hold is ${max}`,
  saved: (day: string, amount: string | null, streak: number) =>
    `${day} ${amount ? `logged, ${amount}` : "cleared"}. Current streak: ${streak} ${streak === 1 ? "day" : "days"}.`,
};

export type Words = typeof words;

export const DAY = 864e5,
  RAMP: Habit["colors"] = ["#542a18", "#93431d", "#d86a2b", "#ffae78"];

export const ms = (day: string) => Date.parse(`${day}T00:00:00Z`);

export const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

export const shift = (day: string, n: number) => iso(ms(day) + n * DAY);

export const has = (log: Habit["log"], day: string) => (log[day]?.value ?? 0) > 0;

export function streaks(log: Habit["log"], today: string, year: number) {
  const open = !has(log, today),
    end = open ? shift(today, -1) : today;
  let n = 0;
  while (has(log, shift(end, -n))) n++;
  const current = { from: shift(end, 1 - n), to: end, n, open },
    longest = { from: "", to: "", n: 0 };
  let run = 0;
  for (let day = `${year}-01-01`; day <= today && day <= `${year}-12-31`; day = shift(day, 1)) {
    run = has(log, day) ? run + 1 : 0;
    if (run > longest.n) Object.assign(longest, { from: shift(day, 1 - run), to: day, n: run });
  }
  return { current, longest };
}

/* on a phone the year scrolls sideways */
export function bring(inside: Element | null, day: string) {
  const scroller = inside?.closest(".uv-habit")?.querySelector(".uv-habit-scroll");
  const box = scroller?.getBoundingClientRect(),
    s = scroller?.querySelector(`[data-day="${day}"]`)?.getBoundingClientRect();
  if (box && s) scroller!.scrollLeft += s.left + s.width / 2 - box.left - box.width / 2;
}

export function quarters(log: Habit["log"]): [number, number, number] {
  const v = Object.values(log)
      .map((e) => e.value)
      .filter((n) => n > 0)
      .sort((a, b) => a - b),
    at = (k: number) => v[Math.floor(v.length * k)] ?? 1;
  return [at(0.25), at(0.5), at(0.75)];
}
