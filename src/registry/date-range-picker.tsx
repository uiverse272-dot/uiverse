"use client";

/**
 * Date range picker. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DateRangePicker label="Your stay" name="stay" today="2026-11-03" minNights={2} unavailable={["2026-11-05"]} price={(day) => prices[day]} />
 *
 * Every date is a plain "YYYY-MM-DD" string, so no time zone can move it by a day. Pass `today` from
 * your server: the same markup then comes out on both sides. `unavailable` lists booked nights; a stay
 * may still end on the morning of one. `name="stay"` submits `stay-start` and `stay-end`.
 * `RangeCalendar` is the panel by itself, to show in the page.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-stay, .uv-stay * { box-sizing: border-box; }
.uv-stay { --_a: var(--uv-accent, #1f6f78); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #102a33); --_r: var(--uv-radius, 12px); --_soft: color-mix(in srgb, var(--_ink) 76%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 16%, var(--_bg)); --_wash: color-mix(in srgb, var(--_a) 13%, var(--_bg)); --_pale: color-mix(in srgb, var(--_a) 7%, var(--_bg)); --_warn: #9a4a1c; min-width: 0; color: var(--_ink); font-size: 14px; line-height: 20px; font-variant-numeric: tabular-nums; anchor-scope: --uv-stay; }
.uv-stay button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-stay button:disabled { opacity: .35; cursor: default; }
.uv-stay :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-stay small { color: var(--_soft); font-size: 12px; line-height: 16px; }
.uv-stay-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-stay-ends { display: flex; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_bg); anchor-name: --uv-stay; }
.uv-stay-ends[data-open] { border-color: var(--_a); box-shadow: 0 0 0 1px var(--_a); }
.uv-stay-ends[data-bad] { border-color: var(--_warn); }
.uv-stay .uv-stay-ends button { flex: 1; min-width: 0; padding: 8px 14px; border-radius: calc(var(--_r) - 1px); font-weight: 600; text-align: start; }
.uv-stay .uv-stay-ends button:hover { background: var(--_pale); }
.uv-stay-ends button + button { box-shadow: inset 1px 0 var(--_line); }
.uv-stay-ends button + button:dir(rtl) { box-shadow: inset -1px 0 var(--_line); }
.uv-stay-ends small { display: block; font-size: 11px; line-height: 14px; }
.uv-stay-ends i { color: var(--_a); font-style: normal; font-weight: 500; }
.uv-stay-ends [data-empty] { color: var(--_soft); font-weight: 400; }
.uv-stay-error { margin: 6px 0 0; color: var(--_warn); font-size: 13px; }
.uv-stay-pop { position: fixed; inset: auto; width: min(692px, 100vw - 16px); height: fit-content; max-height: calc(100dvh - 16px); margin: 8px 0; padding: 0; overflow: auto; border: 1px solid var(--_line); border-radius: calc(var(--_r) + 6px); background: var(--_bg); color: inherit; box-shadow: 0 20px 44px -18px #102a334d, 0 4px 10px -6px #102a3314; position-anchor: --uv-stay; position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block, flip-block flip-inline, --uv-stay-mid; animation: uv-stay-in .18s ease-out; }
@position-try --uv-stay-mid { position-area: none; inset: 8px; margin: auto; }
@keyframes uv-stay-in { from { opacity: 0; } }
.uv-stay-cal { container-type: inline-size; background: var(--_bg); }
.uv-stay-top, .uv-stay-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; padding: 14px 20px; border-bottom: 1px solid var(--_line); }
.uv-stay-top > div { display: flex; flex-wrap: wrap; gap: 6px; }
.uv-stay .uv-stay-top button { min-height: 32px; padding: 0 12px; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--_line); color: var(--_soft); font-size: 13px; font-weight: 500; }
.uv-stay .uv-stay-top button[aria-pressed="true"] { background: #efe7d8; box-shadow: inset 0 0 0 1px #d9ccb3; color: #102a33; }
.uv-stay-months { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 28px; padding: 12px 20px 8px; }
.uv-stay .uv-stay-turn { position: absolute; top: 10px; inset-inline-start: 14px; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 8px; }
.uv-stay .uv-stay-turn + .uv-stay-turn { inset-inline: auto 14px; }
.uv-stay-turn:hover:enabled { background: var(--_pale); }
.uv-stay-turn svg { width: 18px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-stay-turn svg:dir(rtl) { transform: scaleX(-1); }
.uv-stay table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.uv-stay caption { padding: 0; font: 600 16px/36px "Iowan Old Style", Palatino, Georgia, serif; text-align: center; }
.uv-stay th { height: 24px; padding: 0; color: var(--_soft); font-size: 11px; font-weight: 600; text-align: center; }
.uv-stay td { position: relative; height: 46px; padding: 1px 0; }
.uv-stay td::before { content: ""; position: absolute; inset: 2px 0; }
.uv-stay td[data-in]::before { background: var(--_wash); }
.uv-stay td[data-preview]::before { background: var(--_pale); }
.uv-stay td[data-from]::before { inset-inline-start: 50%; }
.uv-stay td[data-to]::before { inset-inline-end: 50%; }
.uv-stay td:first-child::before { border-start-start-radius: 10px; border-end-start-radius: 10px; }
.uv-stay td:last-child::before { border-start-end-radius: 10px; border-end-end-radius: 10px; }
.uv-stay .uv-stay-day { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; height: 44px; border-radius: 10px; font-weight: 500; line-height: 18px; transition: background .12s; }
.uv-stay-day small { font-size: 11px; line-height: 12px; }
.uv-stay .uv-stay-day:focus-visible { outline-offset: -2px; }
.uv-stay .uv-stay-day:hover:not([aria-disabled="true"], [data-end]) { box-shadow: inset 0 0 0 1px var(--_a); }
.uv-stay-day[aria-current] { box-shadow: inset 0 0 0 1px var(--_ink); font-weight: 700; }
.uv-stay-day[data-flex]::after { content: ""; position: absolute; inset: 3px; border: 1px dashed var(--_a); border-radius: 8px; }
.uv-stay .uv-stay-day[aria-disabled="true"] { color: color-mix(in srgb, var(--_ink) 45%, var(--_bg)); font-weight: 400; cursor: default; }
.uv-stay-day[aria-disabled="true"] small { color: inherit; }
.uv-stay-day[data-booked], .uv-stay-top s { text-decoration: line-through; }
.uv-stay .uv-stay-day[data-end="end"] { background: var(--_a); color: var(--uv-on, #fff); }
.uv-stay-day[data-end="end"] small { color: inherit; }
.uv-stay .uv-stay-day[data-end="preview"] { background: var(--_bg); box-shadow: inset 0 0 0 1.5px var(--_a); color: var(--_a); }
.uv-stay-foot { position: sticky; bottom: 0; border-top: 1px solid var(--_line); border-bottom: 0; background: var(--_bg); }
.uv-stay-foot p { flex: 1 1 200px; margin: 0; }
.uv-stay-foot b { display: block; font-size: 16px; line-height: 22px; font-weight: 650; }
.uv-stay-foot p[data-preview] b { color: var(--_soft); }
.uv-stay-foot small { display: block; min-height: 18px; font-size: 13px; line-height: 18px; }
.uv-stay-foot p[data-warn] small { color: var(--_warn); }
.uv-stay .uv-stay-foot button { height: 44px; padding: 0 16px; border-radius: 10px; font-weight: 600; }
.uv-stay .uv-stay-foot button:first-of-type { text-decoration: underline; text-underline-offset: 4px; }
.uv-stay .uv-stay-foot button:last-of-type:not(:first-of-type) { background: var(--_ink); color: var(--_bg); }
@container (max-width: 560px) { .uv-stay-months { grid-template-columns: minmax(0, 1fr); padding-inline: 12px; } .uv-stay-months table + table { display: none; } .uv-stay-top, .uv-stay-foot { padding: 12px; } .uv-stay-foot p { flex-basis: 100%; } .uv-stay .uv-stay-foot button { flex: 1; } }
@media (prefers-reduced-motion: reduce) { .uv-stay * { animation: none !important; transition: none !important; } }
`;

/** Dates are "YYYY-MM-DD"; `flex` is how many days either way are fine too. */
export type DateRange = { start: string | null; end: string | null; flex?: number };

/** The words shown; translate them with `text`. */
const words = {
  start: "Check-in", end: "Check-out", add: "Add date", pickStart: "Choose your check-in", pickEnd: "Now choose your check-out",
  nights: (n: number) => (n === 1 ? "1 night" : `${n} nights`), minimum: (n: number) => `${n}-night minimum`, average: (price: string) => `about ${price} a night`,
  booked: "Booked", leaveOnly: "Check-out only", tooShort: "Not enough free nights from here", outside: "Not open for booking",
  flexible: "How flexible are your dates?", exact: "Exact dates", flex: (n: number) => `± ${n} ${n === 1 ? "day" : "days"}`,
  previous: "Previous month", next: "Next month", clear: "Clear dates", done: "Done", required: "Choose both dates.",
};

type CalendarProps = {
  /** today's date where the stay is; also the first day that can be picked, unless `min` is set */
  today: string;
  min?: string;
  /** the last day a stay can end; a year after the first by default */
  max?: string;
  /** booked nights */
  unavailable?: string[] | ((day: string) => boolean);
  minNights?: number;
  /** the price of one night, shown under each day and added up */
  price?: (day: string) => number;
  currency?: string;
  /** the language of dates and prices, such as "en-GB" */
  locale?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  /** offers these numbers of days either way, such as [1, 3] */
  flexible?: number[];
  text?: Partial<typeof words>;
};

/* inside, a day is a whole number of days since 1970, in UTC */
const DAY = 864e5;
const toDay = (iso: string) => Date.parse(iso) / DAY;
const toIso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
const monthOf = (day: number) => { const d = new Date(day * DAY); return d.getUTCFullYear() * 12 + d.getUTCMonth(); };
const firstOf = (month: number) => Date.UTC(Math.floor(month / 12), month % 12) / DAY;
/* fixed to UTC and this calendar, or a locale such as ar-SA would name other months than the grid shows */
const formatter = (locale: string, options: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat(locale, { timeZone: "UTC", calendar: "gregory", ...options }); return (day: number) => f.format(day * DAY); };
const shortDate = { weekday: "short", day: "numeric", month: "short" } as const;

export function RangeCalendar({
  value, onChange, onDone, focusOn, today, min = today, max = toIso(toDay(min) + 365), unavailable = [], minNights = 1, price, currency = "USD", locale = "en", weekStart = 1, flexible, text,
}: CalendarProps & {
  value: DateRange; onChange: (value: DateRange) => void;
  /** shows a Done button */
  onDone?: () => void;
  /** takes the focus to one end when it appears */
  focusOn?: "start" | "end";
}) {
  const t = { ...words, ...text };
  const first = toDay(min), last = toDay(max), start = value.start ? toDay(value.start) : null, end = value.end ? toDay(value.end) : null, flex = value.flex ?? 0;
  const [at, setAt] = useState(Math.min(last, (focusOn === "end" ? (end ?? (start === null ? null : start + minNights)) : start) ?? first)); /* the one day Tab lands on */
  const [view, setView] = useState(monthOf(at));
  const [point, setPoint] = useState<number | null>(null);
  const [warning, setWarning] = useState("");
  const months = useRef<HTMLDivElement>(null);
  const refocus = useRef(Boolean(focusOn));
  /* a day reached by keyboard may be in another month, so its button exists only after the render */
  useEffect(() => {
    if (refocus.current) months.current?.querySelector<HTMLElement>('td [tabindex="0"]')?.focus();
    refocus.current = false;
  });

  const booked = (day: number) => (typeof unavailable === "function" ? unavailable(toIso(day)) : unavailable.includes(toIso(day)));
  const taken = (day: number) => day < first || day >= last || booked(day);
  const canStart = (day: number) => { for (let i = 0; i < minNights; i++) if (taken(day + i)) return false; return true; };
  const picking = start !== null && end === null;
  let latest = start ?? 0; /* the longest stay from here ends the day the next booking starts */
  if (picking) while (!taken(latest)) latest++;
  const canEnd = (day: number) => picking && day >= start + minNights && day <= latest;
  const preview = point !== null && canEnd(point) ? point : null;
  const until = end ?? preview;

  const name = formatter(locale, { weekday: "long", day: "numeric", month: "long" }), short = formatter(locale, shortDate), number = formatter(locale, { day: "numeric" });
  const title = formatter(locale, { month: "long", year: "numeric" }), weekday = formatter(locale, { weekday: "long" }), weekdayShort = formatter(locale, { weekday: "short" });
  const coins = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
  const total = start === null || until === null || !price ? 0 : Array.from({ length: until - start }, (_, i) => price(toIso(start + i))).reduce((a, b) => a + b, 0);
  const why = (day: number) => {
    if (picking && day > start && day < start + minNights) return t.minimum(minNights);
    if (canEnd(day)) return taken(day) ? t.leaveOnly : "";
    return canStart(day) ? "" : day < first || day > last ? t.outside : booked(day) ? t.booked : t.tooShort;
  };

  function pick(day: number) {
    setAt(day);
    setPoint(null);
    setWarning("");
    if (canEnd(day)) return onChange({ ...value, end: toIso(day) });
    if (picking && day === start) return onChange({ ...value, start: null });
    const no = why(day);
    if (no) setWarning(`${short(day)}: ${no}`);
    else onChange({ ...value, start: toIso(day), end: null });
  }
  /* a narrow panel hides the second month */
  const wide = () => Boolean(months.current?.querySelector<HTMLElement>("table + table")?.offsetParent);
  function turn(by: number) {
    const to = view + by;
    setView(to);
    if (monthOf(at) !== to && !(wide() && monthOf(at) === to + 1)) setAt(Math.max(first, firstOf(to)));
  }
  function onKeyDown(e: React.KeyboardEvent) {
    const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1, column = (at + 4 - weekStart + 7) % 7;
    const addMonths = (n: number) => { const m = monthOf(at) + n; return Math.min(firstOf(m) + at - firstOf(monthOf(at)), firstOf(m + 1) - 1); };
    const to = { ArrowLeft: at - flip, ArrowRight: at + flip, ArrowUp: at - 7, ArrowDown: at + 7, Home: at - column, End: at + 6 - column, PageUp: addMonths(-1), PageDown: addMonths(1) }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const day = Math.max(first, Math.min(last, to)), month = monthOf(day), side = wide() ? 1 : 0;
    refocus.current = true;
    setAt(day);
    setPoint(day);
    setWarning("");
    if (month < view) setView(month); else if (month > view + side) setView(month - side);
  }

  const cell = (day: number) => {
    const from = day === start, to = day === until, inside = start !== null && until !== null && day >= start && day <= until && until > start;
    const near = flex > 0 && !inside && !from && day >= first && [start, end].some((d) => d !== null && Math.abs(day - d) <= flex);
    const leaves = canEnd(day), off = !leaves && !canStart(day), cost = price && !off ? coins.format(price(toIso(day))) : "";
    const notes = [name(day), cost, from || day === end ? "" : why(day), from ? t.start : "", day === end ? t.end : ""].filter(Boolean).join(", ");
    return (
      <td key={day} aria-selected={from || (end !== null && inside)} data-in={(inside && !preview) || undefined} data-preview={(inside && preview) || undefined} data-from={from || undefined} data-to={to || undefined}>
        <button
          type="button" className="uv-stay-day" tabIndex={day === at ? 0 : -1} aria-label={notes} aria-disabled={off} aria-current={day === toDay(today) ? "date" : undefined}
          data-end={from || day === end ? "end" : to ? "preview" : undefined} data-booked={(booked(day) && !leaves) || undefined} data-flex={near || undefined}
          onClick={() => pick(day)} onKeyDown={onKeyDown} onPointerEnter={() => setPoint(day)}
        >
          {number(day)}{price ? <small>{cost || " "}</small> : null}
        </button>
      </td>
    );
  };
  const month = (m: number) => {
    const from = firstOf(m), lead = (from + 4 - weekStart + 7) % 7, count = firstOf(m + 1) - from;
    return (
      <table key={m} role="grid">
        <caption aria-live="polite">{title(from)}</caption>
        {/* day 3 was a Sunday */}
        <thead><tr>{Array.from({ length: 7 }, (_, i) => 3 + weekStart + i).map((d) => <th key={d} scope="col" aria-label={weekday(d)}>{weekdayShort(d)}</th>)}</tr></thead>
        <tbody>{[0, 1, 2, 3, 4, 5].map((w) => <tr key={w}>{Array.from({ length: 7 }, (_, i) => w * 7 + i - lead).map((d) => (d < 0 || d >= count ? <td key={d} /> : cell(from + d)))}</tr>)}</tbody>
      </table>
    );
  };

  const nights = start !== null && until !== null ? until - start : 0;
  const hint = [
    start === null ? "" : until === null ? `${t.start}: ${short(start)}` : `${short(start)} – ${short(until)}`,
    nights && price ? t.average(coins.format(Math.round(total / nights))) : "", flex ? t.flex(flex) : "", nights || minNights < 2 ? "" : t.minimum(minNights),
  ].filter(Boolean).join(" · ");
  return (
    <div className="uv-stay">
      <style href="uv-date-range-picker" precedence="medium">{css}</style>
      <div className="uv-stay-cal">
        {flexible || minNights > 1 ? (
          <div className="uv-stay-top">
            {flexible ? <div role="group" aria-label={t.flexible}>{[0, ...flexible].map((n) => <button key={n} type="button" aria-pressed={n === flex} onClick={() => onChange({ ...value, flex: n })}>{n ? t.flex(n) : t.exact}</button>)}</div> : null}
            <small><s aria-hidden="true">{number(13)}</s> {t.booked}{minNights > 1 ? ` · ${t.minimum(minNights)}` : ""}</small>
          </div>
        ) : null}
        <div className="uv-stay-months" ref={months} onPointerLeave={() => setPoint(null)}>
          <button type="button" className="uv-stay-turn" aria-label={t.previous} disabled={view <= monthOf(first)} onClick={() => turn(-1)}><svg viewBox="0 0 24 24"><path d="m14.500 6-6 6 6 6" /></svg></button>
          <button type="button" className="uv-stay-turn" aria-label={t.next} disabled={view >= monthOf(last)} onClick={() => turn(1)}><svg viewBox="0 0 24 24"><path d="m9.500 6 6 6-6 6" /></svg></button>
          {month(view)}{month(view + 1)}
        </div>
        <div className="uv-stay-foot">
          <p aria-live="polite" data-preview={preview !== null || undefined} data-warn={warning ? "" : undefined}>
            <b>{start === null ? t.pickStart : !nights ? t.pickEnd : `${t.nights(nights)}${price ? ` · ${coins.format(total)}` : ""}`}</b>
            <small>{warning || (picking && point !== null && why(point)) || hint}</small>
          </p>
          <button type="button" disabled={start === null} onClick={() => { setWarning(""); refocus.current = true; onChange({ ...value, start: null, end: null }); }}>{t.clear}</button>
          {onDone ? <button type="button" onClick={onDone}>{t.done}</button> : null}
        </div>
      </div>
    </div>
  );
}

const show = (el: HTMLElement | null) => { if (el && !el.matches(":popover-open")) el.showPopover(); };
const nothing: DateRange = { start: null, end: null };

export function DateRangePicker({ label, value, defaultValue = nothing, onChange, name, required, error, ...calendar }: CalendarProps & {
  label: string;
  /** with `onChange`, keeps the dates in your own state; the end is null until it is picked */
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange) => void;
  /** submits `name-start` and `name-end`, and `name-flex` with `flexible` */
  name?: string;
  required?: boolean;
  /** an error of your own */
  error?: string;
}) {
  const id = useId();
  const t = { ...words, ...calendar.text };
  const root = useRef<HTMLDivElement>(null);
  const [initial] = useState(defaultValue);
  const [own, setOwn] = useState(defaultValue);
  const [open, setOpen] = useState<"start" | "end" | null>(null);
  const [missing, setMissing] = useState(false);
  const range = value ?? own, whole = Boolean(range.start && range.end);
  const problem = error ?? (missing && !whole ? t.required : "");
  const short = formatter(calendar.locale ?? "en", shortDate);
  const button = (side: string | null) => root.current?.querySelector<HTMLElement>(`[data-side="${side}"]`);
  const shut = () => { setOpen(null); button(open)?.focus(); };

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); };
  }, [open]);
  useEffect(() => {
    const form = root.current?.closest("form");
    const reset = () => { setOwn(initial); setMissing(false); };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [initial]);

  return (
    <div className="uv-stay" ref={root}>
      <style href="uv-date-range-picker" precedence="medium">{css}</style>
      <div className="uv-stay-ends" role="group" aria-label={label} aria-describedby={`${id}-error`} data-open={open ?? undefined} data-bad={problem ? "" : undefined}>
        {(["start", "end"] as const).map((side) => {
          const day = range[side];
          return (
            <button key={side} type="button" data-side={side} aria-haspopup="dialog" aria-expanded={open === side} onClick={() => setOpen(open === side ? null : side)}>
              <small>{t[side]}</small>{day ? <>{short(toDay(day))}{range.flex ? <i> ±{range.flex}</i> : null}</> : <span data-empty="">{t.add}</span>}
            </button>
          );
        })}
      </div>
      {open ? (
        <div className="uv-stay-pop" popover="manual" ref={show} role="dialog" aria-label={label} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); shut(); } }}>
          <RangeCalendar {...calendar} key={open} focusOn={open} value={range} onChange={(v) => { setOwn(v); onChange?.(v); }} onDone={shut} />
        </div>
      ) : null}
      <p className="uv-stay-error" id={`${id}-error`} role="alert" hidden={!problem}>{problem}</p>
      {name && range.start && range.end ? <><input type="hidden" name={`${name}-start`} value={range.start} /><input type="hidden" name={`${name}-end`} value={range.end} />{calendar.flexible ? <input type="hidden" name={`${name}-flex`} value={range.flex ?? 0} /> : null}</> : null}
      {/* makes the browser hold back a form without both dates */}
      {required ? (
        <input
          className="uv-stay-sr" required tabIndex={-1} aria-hidden="true" aria-label={label} value={whole ? "ok" : ""} onChange={() => {}}
          onInvalid={(e) => {
            e.preventDefault();
            setMissing(true);
            if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget) button(range.start ? "end" : "start")?.focus();
          }}
        />
      ) : null}
    </div>
  );
}

/* sample data: an invented cottage. Friday and Saturday nights cost more */
const booked = ["2026-11-05", "2026-11-06", "2026-11-07", "2026-11-20", "2026-11-21", "2026-11-27", "2026-11-28", "2026-12-04", "2026-12-05", "2026-12-24", "2026-12-25"];
const nightly = (day: string) => [230, 215, 215, 215, 215, 290, 290][new Date(day).getUTCDay()];

export default function DateRangePickerExample() {
  const [said, setSaid] = useState("Two bedrooms on the edge of the marsh");
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); setSaid(`Held for you: ${f.get("stay-start")} to ${f.get("stay-end")}`); }}
      style={{ maxWidth: 760, padding: 20, borderRadius: 18, background: "#eef3f2", color: "#102a33", font: '14px/20px system-ui, "Segoe UI", Roboto, sans-serif' }}
    >
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <div style={{ flex: "1 1 200px" }}>
          <b style={{ display: "block", font: '600 17px/22px "Iowan Old Style", Palatino, Georgia, serif' }}>Curlew Cottage</b>
          <span role="status">{said}</span>
        </div>
        <div style={{ flex: "2 1 270px" }}>
          <DateRangePicker label="Your stay" name="stay" required today="2026-11-03" defaultValue={{ start: "2026-11-12", end: "2026-11-17" }} minNights={2} unavailable={booked} price={nightly} flexible={[1, 3]} locale="en-GB" />
        </div>
        <button type="submit" style={{ height: 52, padding: "0 20px", border: 0, borderRadius: 12, background: "#1f6f78", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }}>Reserve</button>
      </div>
    </form>
  );
}
