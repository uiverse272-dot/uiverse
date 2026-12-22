"use client";

/**
 * Appointment picker. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <BookingCalendar today={new Date()} getFree={(day) => free[isoDay(day)] ?? []} onBook={(start, minutes) => save(start, minutes)} />
 *
 * `getFree` returns the day in quarter hours from `opens`, true where nothing is booked. The bar
 * under each day shows how much is left. Arrow keys move by day and week, Page Up and Down by four
 * weeks, and closed days are skipped. `locale` sets the language of every date.
 */
import { useEffect, useRef, useState } from "react";

const css = `
.uv-book, .uv-book * { box-sizing: border-box; }
.uv-book { --_a: var(--uv-accent, #2f6b4f); --_warm: #c9603c; --_ink: #1d2a22; --_soft: #5c6b61; --_line: #d5ddd2; container-type: inline-size; color: var(--_ink); font-size: 15px; line-height: 1.35; font-variant-numeric: tabular-nums; }
.uv-book button, .uv-book select { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-book :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-book-in { display: grid; grid-template-columns: minmax(0, 1fr) 252px; overflow: hidden; border-radius: 24px; background: #fdfdf9; }
.uv-book-cal { padding: 22px 24px 20px; }
.uv-book-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.uv-book h2, .uv-book h3 { margin: 0; font-size: 21px; font-weight: 600; }
.uv-book-top button { display: inline-grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; }
.uv-book-top button:hover:not(:disabled) { background: #dfe6dc; }
.uv-book-top button:disabled { opacity: .3; cursor: default; }
.uv-book-top svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.uv-book-top svg:dir(rtl) { transform: scaleX(-1); }
.uv-book table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.uv-book th { padding: 0 0 6px; color: var(--_soft); font-size: 13px; font-weight: 500; text-align: center; }
.uv-book td { padding: 2px; }
.uv-book .uv-book-day { position: relative; width: 100%; height: 50px; padding-bottom: 9px; border-radius: 13px; transition: background .12s; }
.uv-book-day:hover:not(:disabled) { background: #e7ede4; }
.uv-book-day:disabled { color: #9aa69e; cursor: default; }
.uv-book-day::after { content: ""; position: absolute; left: 50%; bottom: 9px; width: 22px; height: 4px; margin-left: -11px; border-radius: 2px; background: linear-gradient(90deg, var(--_a) calc(var(--free) * 100%), var(--_line) 0); }
.uv-book-day[data-few]::after { background: linear-gradient(90deg, var(--_warm) calc(var(--free) * 100%), var(--_line) 0); }
.uv-book-day:disabled::after { display: none; }
.uv-book-day[aria-current] { font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.uv-book .uv-book-day[aria-pressed="true"] { background: var(--_a); color: #fff; }
.uv-book-day[aria-pressed="true"]::after { background: linear-gradient(90deg, #fff calc(var(--free) * 100%), #ffffff55 0); }
.uv-book-side { display: flex; flex-direction: column; padding: 22px 20px 20px; background: #eef2eb; }
.uv-book-side h3 { font-size: 17px; }
.uv-book-len { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; margin: 12px 0 14px; padding: 3px; border-radius: 11px; background: #dce4d8; }
.uv-book-len button { height: 32px; border-radius: 9px; font-size: 14px; }
.uv-book-len button[aria-pressed="true"] { background: #fdfdf9; font-weight: 600; box-shadow: 0 1px 3px #1d2a2226; }
.uv-book-times { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-content: start; height: 212px; margin: -2px; padding: 2px; overflow: auto; scrollbar-width: thin; }
.uv-book-times p { grid-column: 1 / -1; margin: 0; padding-top: 4px; color: var(--_soft); font-size: 13px; }
.uv-book-times button { height: 38px; border-radius: 10px; background: #fdfdf9; }
.uv-book-times button:hover { box-shadow: inset 0 0 0 1.5px var(--_a); }
.uv-book-times button[aria-pressed="true"] { background: var(--_a); color: #fff; }
.uv-book-side label { display: grid; margin-top: 12px; color: var(--_soft); font-size: 13px; }
.uv-book-side select { height: 34px; border-bottom: 1px solid #b9c6b7; color: var(--_ink); font-size: 15px; }
.uv-book .uv-book-go { margin-top: 14px; height: 46px; border-radius: 13px; background: var(--_ink); color: #fff; font-weight: 600; }
.uv-book-go:hover:not(:disabled) { background: var(--_a); }
.uv-book .uv-book-go:disabled { background: #cbd5c8; color: #5c6b61; cursor: default; }
@container (max-width: 600px) { .uv-book-in { grid-template-columns: minmax(0, 1fr); } .uv-book-cal { padding: 18px 14px; } .uv-book .uv-book-day { height: 46px; } .uv-book-times { height: auto; max-height: 260px; grid-template-columns: repeat(3, 1fr); } }
@media (prefers-reduced-motion: reduce) { .uv-book * { transition: none !important; } }
`;

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const monthOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

type Zone = { name: string; /** hours ahead of the place you visit */ offset: number };

export function BookingCalendar({
  today, getFree, onBook, opens = 9 * 60, lengths = [15, 30, 60], zones, locale = "en", weekStart = 0, start = today,
}: {
  today: Date;
  getFree: (day: Date) => boolean[];
  /** `start` is in the time of the place you visit */
  onBook: (start: Date, minutes: number) => void;
  /** opening time, in minutes after midnight */
  opens?: number;
  lengths?: number[];
  /** offers other time zones; the first is the place itself */
  zones?: Zone[];
  locale?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  /** the day that starts selected */
  start?: Date;
}) {
  const [month, setMonth] = useState(monthOf(start));
  const [day, setDay] = useState(start);
  const [length, setLength] = useState(lengths[Math.min(1, lengths.length - 1)]);
  const [time, setTime] = useState<number | null>(null);
  const [zone, setZone] = useState(0);
  const grid = useRef<HTMLTableSectionElement>(null);
  const refocus = useRef(false);

  const text = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o).format(d);
  const free = (d: Date) => (d < today && !sameDay(d, today) ? [] : getFree(d));
  /* every start where the whole visit fits */
  const starts = (d: Date) => {
    const f = free(d), n = length / 15, out: number[] = [];
    for (let q = 0; q + n <= f.length; q += n) if (f.slice(q, q + n).every(Boolean)) out.push(opens + q * 15);
    return out;
  };
  const clock = (m: number) => text(new Date(2000, 0, 1, 0, m + (zones?.[zone].offset ?? 0) * 60), { hour: "numeric", minute: "2-digit" });

  /* a day chosen by keyboard may be in another month, so its button exists only after the render */
  useEffect(() => {
    if (refocus.current) grid.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    refocus.current = false;
  }, [day]);

  function choose(d: Date) {
    setDay(d);
    setTime(null);
    setMonth(monthOf(d));
  }
  function onKeyDown(e: React.KeyboardEvent, from: Date) {
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    const step = { ArrowLeft: -flip, ArrowRight: flip, ArrowUp: -7, ArrowDown: 7, PageUp: -28, PageDown: 28 }[e.key];
    if (!step) return;
    e.preventDefault();
    let d = addDays(from, step);
    for (let i = 0; i < 40 && !starts(d).length; i++) d = addDays(d, Math.sign(step));
    if (!starts(d).length) return;
    refocus.current = true;
    choose(d);
  }

  const lead = (month.getDay() - weekStart + 7) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => addDays(month, i))];
  const weeks = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const shown = cells.some((d) => d && sameDay(d, day) && starts(d).length);
  const entry = shown ? day : cells.find((d) => d && starts(d).length); /* the one day Tab lands on */
  const open = starts(day);
  const parts = [{ name: "Morning", times: open.filter((m) => m < 720) }, { name: "Afternoon", times: open.filter((m) => m >= 720) }].filter((p) => p.times.length);
  const turn = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <div className="uv-book">
      <style href="uv-booking-slots" precedence="medium">{css}</style>
      <div className="uv-book-in">
        <section className="uv-book-cal">
          <div className="uv-book-top">
            <h2 aria-live="polite">{text(month, { month: "long", year: "numeric" })}</h2>
            <div>
              <button type="button" aria-label="Previous month" disabled={month <= monthOf(today)} onClick={() => turn(-1)}><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg></button>
              <button type="button" aria-label="Next month" onClick={() => turn(1)}><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg></button>
            </div>
          </div>
          <table>
            {/* 2 January 2000 was a Sunday */}
            <thead><tr>{Array.from({ length: 7 }, (_, i) => new Date(2000, 0, 2 + weekStart + i)).map((d) => <th key={d.getDay()} scope="col" aria-label={text(d, { weekday: "long" })}>{text(d, { weekday: "short" })}</th>)}</tr></thead>
            <tbody ref={grid}>
              {weeks.map((week, w) => (
                <tr key={w}>
                  {week.map((d, i) => {
                    if (!d) return <td key={i} />;
                    const f = free(d), share = f.length ? f.filter(Boolean).length / f.length : 0, n = starts(d).length;
                    return (
                      <td key={i}>
                        <button
                          type="button" className="uv-book-day" disabled={!n} data-few={share < 0.35 || undefined} aria-current={sameDay(d, today) ? "date" : undefined}
                          aria-pressed={sameDay(d, day)} tabIndex={entry && sameDay(d, entry) ? 0 : -1} style={{ "--free": share } as React.CSSProperties}
                          aria-label={`${text(d, { weekday: "long", day: "numeric", month: "long" })}, ${n} times free`} onClick={() => choose(d)} onKeyDown={(e) => onKeyDown(e, d)}
                        >
                          {text(d, { day: "numeric" })}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="uv-book-side">
          <h3>{text(day, { weekday: "long", day: "numeric", month: "long" })}</h3>
          <div className="uv-book-len" role="group" aria-label="Visit length">
            {lengths.map((l) => <button key={l} type="button" aria-pressed={l === length} onClick={() => { setLength(l); setTime(null); }}>{l} min</button>)}
          </div>
          <div className="uv-book-times">
            {parts.length ? null : <p>No gap that long. Try a shorter visit.</p>}
            {parts.map((p) => [
              <p key={p.name}>{p.name}{zone ? ` in ${zones![0].name}` : ""}</p>,
              ...p.times.map((m) => <button key={m} type="button" aria-pressed={m === time} onClick={() => setTime(m)}>{clock(m)}</button>),
            ])}
          </div>
          {zones ? (
            <label>Times shown in<select value={zone} onChange={(e) => setZone(Number(e.target.value))}>{zones.map((z, i) => <option key={z.name} value={i}>{z.name}</option>)}</select></label>
          ) : null}
          <button type="button" className="uv-book-go" disabled={time === null} onClick={() => onBook(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, time!), length)}>{time === null ? "Pick a time" : `Book ${clock(time)}`}</button>
        </section>
      </div>
    </div>
  );
}

/* closed on Friday and Saturday; a repeatable sum books some of the rest. Replace it with your API */
function demoFree(d: Date) {
  if (d.getDay() >= 5) return [];
  const key = d.getFullYear() * 1e4 + d.getMonth() * 100 + d.getDate();
  const busy = ((key * 7919) % 5) + 2;
  return Array.from({ length: 32 }, (_, q) => (key * 31 + (q >> 1) * 17 + (q >> 2) * 5) % 8 >= busy);
}

export default function BookingSlotsExample() {
  const [booked, setBooked] = useState("");
  return (
    <div style={{ maxWidth: 760, padding: 20, borderRadius: 20, background: "#dfe6dc", font: '15px/1.35 Seravek, "Gill Sans Nova", Ubuntu, "Segoe UI", system-ui, sans-serif' }}>
      <BookingCalendar
        today={new Date(2027, 2, 9)} start={new Date(2027, 2, 16)} getFree={demoFree}
        zones={[{ name: "Cairo", offset: 0 }, { name: "London", offset: -2 }, { name: "Dubai", offset: 2 }, { name: "New York", offset: -7 }]}
        onBook={(start, minutes) => setBooked(`Booked: ${start.toLocaleString("en", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })} in Cairo, ${minutes} minutes.`)}
      />
      <p role="status" style={{ minHeight: 20, margin: "12px 4px 0", color: "#1d2a22" }}>{booked}</p>
    </div>
  );
}
