"use client";

import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { Chips } from "./parts";

const kinds = {
  start: { name: "First steps", about: "For people who have never done it. Shoes on in five minutes." },
  old: { name: "Over fifty", about: "Slow warm-up, good jokes, tea after." },
  kids: { name: "Small climbers", about: "Ages six to eleven. Parents may watch from the sofa." },
  stuck: { name: "Stuck club", about: "Bring the move you can't do. We'll take it apart." },
  rope: { name: "Learn the rope", about: "Knots, catching and letting down. Come with a friend or find one." },
  late: { name: "Late and quiet", about: "Lights low, music lower." },
};

/** Monday to Sunday: when, what, and how many places are left. */
const week: { day: string; classes: [at: string, kind: keyof typeof kinds, left: number][] }[] = [
  {
    day: "Mon",
    classes: [
      ["18:00", "start", 6],
      ["20:30", "late", 9],
    ],
  },
  {
    day: "Tue",
    classes: [
      ["10:30", "old", 3],
      ["17:00", "kids", 0],
      ["19:00", "stuck", 5],
    ],
  },
  {
    day: "Wed",
    classes: [
      ["18:00", "start", 1],
      ["19:30", "rope", 4],
    ],
  },
  {
    day: "Thu",
    classes: [
      ["10:30", "old", 7],
      ["19:00", "stuck", 2],
    ],
  },
  {
    day: "Fri",
    classes: [
      ["17:00", "kids", 5],
      ["20:30", "late", 11],
    ],
  },
  {
    day: "Sat",
    classes: [
      ["10:00", "kids", 0],
      ["11:30", "start", 8],
      ["14:00", "rope", 2],
    ],
  },
  { day: "Sun", classes: [["11:00", "start", 4]] },
];

export function Classes() {
  const today = useToday(),
    [picked, setPicked] = useKept<number | null>("day", null),
    [mine, setMine] = useKept<string[]>("classes", []);
  const day = picked ?? (today ? (today.getDay() + 6) % 7 : 0);
  const book = (id: string) => setMine((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  return (
    <section>
      <div className="climb-w climb-pg">
        <h1>Classes this week</h1>
        <p>Shoes and harness included. Cancel up to two hours before and nobody minds.</p>
        <div style={{ marginTop: 34 }}>
          <Chips legend="Day" options={week.map((w, i) => [i, w.day])} value={day} onPick={setPicked} />
        </div>
        <div className="climb-day" aria-live="polite">
          {week[day].classes.map(([at, kind, places]) => {
            const id = `${day} ${at}`,
              going = mine.includes(id),
              left = places - (going ? 1 : 0),
              { name, about } = kinds[kind];
            return (
              <div key={id} className="climb-slot">
                <span className="climb-big">{at}</span>
                <div>
                  <h3>{name}</h3>
                  <p>{about}</p>
                </div>
                <span>{places ? `${left} ${left === 1 ? "place" : "places"} left` : "Full"}</span>
                <button type="button" className="climb-btn" aria-pressed={going} disabled={!places} onClick={() => book(id)}>
                  {places ? (going ? "You're in" : "Book") : "Full today"}
                  <span className="climb-vh">{`, ${name} at ${at}`}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
