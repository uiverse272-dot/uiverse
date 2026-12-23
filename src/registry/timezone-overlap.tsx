"use client";

/**
 * Team timezone scrubber. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <TimezoneOverlap date="2027-03-16" places={[{ name: "Lisbon", zone: "Europe/Lisbon" }, { name: "Dubai", zone: "Asia/Dubai", from: 8, to: 16 }]} />
 *
 * `zone` is an IANA name and every half hour goes through Intl on that `date`, so daylight saving is right,
 * even on the day the clocks change. `date` is a prop so the server and the browser draw the same thing;
 * "Now" moves to the real date and time. The bright part of the slider is when everybody is working.
 */
import { useId, useState } from "react";

const css = `
.uv-tzo, .uv-tzo * { box-sizing: border-box; }
.uv-tzo { --_a: var(--uv-accent, #d7ff72); --_bg: var(--uv-surface, #1c2529); --_ink: var(--uv-ink, #f5f5ef); --_soft: color-mix(in srgb, var(--_ink) 68%, var(--_bg)); --_off: color-mix(in srgb, var(--_ink) 14%, var(--_bg)); --_mono: ui-monospace, "SF Mono", Menlo, monospace; container-type: inline-size; border: 1px solid color-mix(in srgb, var(--_ink) 14%, transparent); border-radius: var(--uv-radius, 28px); background: var(--_bg); color: var(--_ink); font-size: 16px; line-height: 1.45; font-variant-numeric: tabular-nums; }
.uv-tzo-in { padding: clamp(18px, 6cqi, 36px); }
.uv-tzo-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; }
.uv-tzo h2 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -.04em; }
.uv-tzo button { min-height: 38px; margin: 0; padding: 0 15px; border: 1px solid color-mix(in srgb, var(--_ink) 24%, transparent); border-radius: 100px; background: none; color: inherit; font: inherit; font-size: 14px; cursor: pointer; transition: background .2s; }
.uv-tzo button:hover { background: var(--_off); }
.uv-tzo :focus-visible { outline: 3px solid var(--_ink); outline-offset: 3px; }
.uv-tzo ul { display: grid; gap: 26px; margin: 26px 0 20px; padding: 0; list-style: none; }
.uv-tzo small { color: var(--_soft); font-size: 13px; }
.uv-tzo strong { font: 400 20px/1.45 var(--_mono); }
.uv-tzo-day { display: flex; gap: clamp(1px, .55cqi, 3px); margin-top: 12px; }
.uv-tzo-day i { flex: 1; height: 27px; border-radius: 3px; background: var(--_off); }
.uv-tzo-day i[data-on] { background: color-mix(in srgb, var(--_ink) 50%, var(--_bg)); }
.uv-tzo-day i[data-at] { background: var(--_a); box-shadow: 0 0 12px color-mix(in srgb, var(--_a) 33%, transparent); scale: 1 1.2; animation: uv-tzo-beat 1.4s 2 alternate; }
@keyframes uv-tzo-beat { from { scale: 1; } }
.uv-tzo-slide { position: relative; height: 32px; }
.uv-tzo-slide::before, .uv-tzo-slide i { content: ""; position: absolute; top: 13px; height: 6px; border-radius: 3px; }
.uv-tzo-slide::before { inset-inline: 0; background: var(--_off); }
.uv-tzo-slide > span { position: absolute; inset: 0 11px; }
.uv-tzo-slide i { background: var(--_a); }
.uv-tzo input { appearance: none; position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; background: none; border-radius: 8px; cursor: pointer; touch-action: pan-y; }
.uv-tzo input::-webkit-slider-runnable-track { background: none; }
.uv-tzo input::-webkit-slider-thumb { appearance: none; box-sizing: border-box; width: 22px; height: 22px; border: 3px solid var(--_bg); border-radius: 50%; background: var(--_a); box-shadow: 0 0 0 1.5px var(--_a); }
.uv-tzo input::-moz-range-thumb { box-sizing: border-box; width: 22px; height: 22px; border: 3px solid var(--_bg); border-radius: 50%; background: var(--_a); box-shadow: 0 0 0 1.5px var(--_a); }
.uv-tzo-foot { margin-top: 8px; font: 12px/1.5 var(--_mono); letter-spacing: .055em; text-transform: uppercase; }
.uv-tzo-foot b { color: var(--_a); font-weight: 700; }
.uv-tzo p { margin: 10px 0 0; color: var(--_soft); font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .uv-tzo * { animation: none !important; transition: none !important; } }
`;

export type Place = {
  name: string;
  /** IANA name, such as "Africa/Cairo" */
  zone: string;
  /** working hours on their own clock, 0 to 24; 22 to 6 is a night shift */
  from?: number;
  to?: number;
};

const SLOTS = 48;
const words = {
  title: "Find overlap", now: "Now", slider: "Time of day", working: "Working", away: "Away",
  count: (n: number, all: number) => `${n} / ${all} working`,
  /** `times` is empty when the team shares no time that day */
  shared: (times: string[]) => (times.length ? `Everyone works ${times.join(" and ")} UTC` : "No time when everyone works"),
};

const instant = (day: string, slot: number) => new Date(Date.parse(`${day}T00:00:00Z`) + slot * 18e5);
const utc = (slot: number) => `${String(slot >> 1).padStart(2, "0")}:${slot % 2 ? "30" : "00"}`;
const works = (hour: number, { from = 9, to = 18 }: Place) => (from <= to ? hour >= from && hour < to : hour >= from || hour < to);
const hourIn = (zone: string) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
  return (at: Date) => Number(f.format(at));
};

export function TimezoneOverlap({
  places, date, defaultTime = "12:00", onChange, locale = "en-GB", labels,
}: {
  places: Place[];
  /** the UTC day to scrub through, "YYYY-MM-DD" */
  date: string;
  /** where the slider starts, "HH:MM" in UTC */
  defaultTime?: string;
  onChange?: (at: Date) => void;
  locale?: string;
  labels?: Partial<typeof words>;
}) {
  const t = { ...words, ...labels }, id = useId();
  const [h, m] = defaultTime.split(":").map(Number);
  const [at, setAt] = useState({ date, day: date, slot: h * 2 + (m >= 30 ? 1 : 0) });
  /* "Now" may have moved to another day; a new `date` from outside wins it back */
  if (at.date !== date) setAt({ date, day: date, slot: at.slot });

  const move = (day: string, slot: number) => { setAt({ date, day, slot }); onChange?.(instant(day, slot)); };
  const now = () => { const d = new Date(); move(d.toISOString().slice(0, 10), d.getUTCHours() * 2 + (d.getUTCMinutes() >= 30 ? 1 : 0)); };

  const time = instant(at.day, at.slot);
  const show = (zone: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: zone, ...o }).format(time);
  const today = show("UTC", { weekday: "short" });
  const hours = places.map((p) => hourIn(p.zone));
  const rows = places.map((p, i) => {
    const hour = hours[i](time), day = show(p.zone, { weekday: "short" });
    return { ...p, hour, on: works(hour, p), clock: show(p.zone, { hour: "2-digit", minute: "2-digit" }), day: day === today ? "" : day };
  });
  const count = t.count(rows.filter((r) => r.on).length, rows.length);

  /* runs of half hours when everybody is working: [first, one past the last] */
  const shared: [number, number][] = [];
  for (let s = 0; s < SLOTS; s++) {
    if (!places.length || !places.every((p, i) => works(hours[i](instant(at.day, s)), p))) continue;
    const last = shared.at(-1);
    if (last?.[1] === s) last[1]++;
    else shared.push([s, s + 1]);
  }
  /* the middle of the thumb goes from slot 0 to slot 47 */
  const pos = (s: number) => (Math.min(SLOTS - 1, Math.max(0, s - 0.5)) / (SLOTS - 1)) * 100;

  return (
    <section className="uv-tzo" aria-labelledby={`${id}-title`}>
      <style href="uv-timezone-overlap" precedence="medium">{css}</style>
      <div className="uv-tzo-in">
        <div className="uv-tzo-row">
          <h2 id={`${id}-title`}>{t.title}</h2>
          <button type="button" onClick={now}>{t.now} <span aria-hidden="true">↺</span></button>
        </div>
        <ul>
          {rows.map((r) => (
            <li key={r.name}>
              <div className="uv-tzo-row"><span>{r.name} <small>· {r.on ? t.working : t.away}{r.day ? ` · ${r.day}` : ""}</small></span><strong><bdi>{r.clock}</bdi></strong></div>
              <div className="uv-tzo-day" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} data-on={works(i, r) || undefined} data-at={i === r.hour || undefined} />)}</div>
            </li>
          ))}
        </ul>
        <div className="uv-tzo-slide">
          <span>{shared.map(([a, b]) => <i key={a} style={{ insetInlineStart: `${pos(a)}%`, width: `${pos(b) - pos(a)}%` }} />)}</span>
          <input
            type="range" min={0} max={SLOTS - 1} value={at.slot} onChange={(e) => move(at.day, Number(e.target.value))} aria-label={t.slider} aria-describedby={`${id}-shared`}
            aria-valuetext={[`${utc(at.slot)} UTC`, count, ...rows.map((r) => `${r.name} ${r.clock} ${r.on ? t.working : t.away}`)].join(", ")}
          />
        </div>
        <div className="uv-tzo-row uv-tzo-foot"><time dateTime={time.toISOString()}><bdi>{utc(at.slot)} UTC</bdi>, <bdi>{today} {show("UTC", { day: "numeric", month: "short" })}</bdi></time><b><bdi>{count}</bdi></b></div>
        <p id={`${id}-shared`}>{t.shared(shared.map(([a, b]) => `${utc(a)}–${utc(b)}`))}</p>
      </div>
    </section>
  );
}

export default function TimezoneOverlapExample() {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 540, padding: "22px 14px", borderRadius: 16, background: "#11171a", fontFamily: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif' }}>
      <div style={{ width: "min(590px, 100%)" }}>
        <TimezoneOverlap date="2027-03-16" places={[{ name: "Lisbon", zone: "Europe/Lisbon" }, { name: "Cairo", zone: "Africa/Cairo" }, { name: "Dubai", zone: "Asia/Dubai" }]} />
      </div>
    </div>
  );
}
