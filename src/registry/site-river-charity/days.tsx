"use client";

import type { CSSProperties } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";

const spots = [
  { name: "Mill Lane bridge", about: "Mostly bottles. Good for beginners.", waders: 24, taken: 17 },
  { name: "Behind the retail park", about: "Trolley country. Bring your strong friend.", waders: 18, taken: 18 },
  { name: "The holly tree spring", about: "A gentle walk and a bit of weeding.", waders: 30, taken: 9 },
  { name: "Car park bend", about: "Where the orange foam was. It's better now.", waders: 20, taken: 14 },
];

/** Every second Saturday, starting with the one after next. */
const saturday = (today: Date, i: number) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + ((6 - today.getDay() + 7) % 7) + 7 + i * 14);

export function Days() {
  const [mine, setMine] = useKept<string[]>("days", []),
    today = useToday();
  const toggle = (name: string) => setMine((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  return (
    <section>
      <div className="ebb-w ebb-pg">
        <h1>Come and get muddy</h1>
        <p style={{ fontSize: 21, marginTop: 20, maxWidth: "44ch" }}>
          Two hours, no experience, children welcome with a grown-up they can boss about.
        </p>
        <ul className="ebb-days">
          {spots.map((s, i) => {
            const going = mine.includes(s.name),
              taken = s.taken + (going ? 1 : 0),
              left = s.waders - taken,
              day = today && saturday(today, i);
            return (
              <li key={s.name}>
                <time dateTime={day?.toLocaleDateString("en-CA")}>
                  {day ? day.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : " "}
                </time>
                <div>
                  <h2 style={{ fontSize: 25 }}>{s.name}</h2>
                  <p>{s.about}</p>
                </div>
                <div>
                  {left ? `${left} pair${left > 1 ? "s" : ""} of waders left` : "All the waders are taken"}
                  <div className="ebb-left">
                    <i style={{ "--p": `${(taken / s.waders) * 100}%` } as CSSProperties} />
                  </div>
                </div>
                <button
                  type="button"
                  className="ebb-b"
                  aria-pressed={going}
                  aria-label={`${s.name}, ${going ? "you're in, press to leave" : left ? "save me a pair" : "full"}`}
                  disabled={!going && !left}
                  onClick={() => toggle(s.name)}>
                  {going ? "You're in" : left ? "Save me a pair" : "Full"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
