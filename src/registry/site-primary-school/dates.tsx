"use client";

import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { long, schoolYear } from "./calendar";

/** Month and day. Months before August belong to the second half of the school year. */
const dates: [what: string, month: number, day: number][] = [
  ["Autumn term begins", 9, 4],
  ["Half-term, a week off", 10, 26],
  ["Last day before winter", 12, 18],
  ["Spring term begins", 1, 5],
  ["Half-term, a week off", 2, 15],
  ["Summer term begins", 4, 12],
  ["Project day, the whole street is invited", 7, 9],
  ["Last day of the year", 7, 21],
];

/** With and without meat. */
const lunches = [
  { day: "Mon", meat: "Tomato soup and cheese toast", green: "Tomato soup and cheese toast" },
  { day: "Tue", meat: "Chicken pie, peas", green: "Leek pie, peas" },
  { day: "Wed", meat: "Rice, beans and corn", green: "Rice, beans and corn" },
  { day: "Thu", meat: "Meatballs and spaghetti", green: "Lentil balls and spaghetti" },
  { day: "Fri", meat: "Fish, chips, no arguments", green: "Halloumi, chips, no arguments" },
];

const away = (days: number) => (days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`);

export function Dates() {
  const today = useToday(),
    [green, setGreen] = useKept("green", false);
  const year = today && dates.map(([, m, d]) => new Date(schoolYear(today) + (m < 8 ? 1 : 0), m - 1, d));
  const next = year ? year.findIndex((d) => d >= today) : -1;
  return (
    <section>
      <div className="tallow-w tallow-pg">
        <h1>Dates and lunch</h1>
        <div className="tallow-terms">
          <div>
            <h2 style={{ marginBottom: 18 }}>This year</h2>
            <ul className="tallow-dates">
              {dates.map(([what], i) => (
                <li key={i} className={!year ? undefined : i === next ? "tallow-next" : year[i] < today ? "tallow-past" : undefined}>
                  <span>{what}</span>
                  <b>
                    {year && long(year[i])}
                    {year && i === next ? (
                      <>
                        <br />
                        {away(Math.round((+year[i] - +today) / 864e5))}
                      </>
                    ) : null}
                  </b>
                </li>
              ))}
            </ul>
          </div>
          <div className="tallow-menu">
            <h2>This week&apos;s lunch</h2>
            <label className="tallow-chk">
              <input type="checkbox" checked={green} onChange={(e) => setGreen(e.target.checked)} />
              Show the meat-free one
            </label>
            <ul>
              {lunches.map((l) => (
                <li key={l.day}>
                  <b>{l.day}</b>
                  <span>{green ? l.green : l.meat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
