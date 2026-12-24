"use client";

import { useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { rooms } from "./data";

type Nights = { from: Date; to?: Date };
const plus = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const nice = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const euro = (n: number) => `€${n}`;

export function Stay({ item }: { item?: string }) {
  const [looked] = useKept("room", "sea"),
    [id, setId] = useState(rooms.some((r) => r.id === item) ? item : looked);
  const [chosen, setChosen] = useKept<Nights | null>("nights", null),
    [key, setKey] = useState(""),
    today = useToday();
  const room = rooms.find((r) => r.id === id)!,
    nights = chosen ?? (today && { from: plus(today, 10), to: plus(today, 13) });
  const count = nights?.to ? Math.round((+nights.to - +nights.from) / 864e5) : 0,
    full = room.price * count,
    off = count > 6 ? Math.round(full * 0.1) : 0;

  const pick = (day: Date) => {
    setKey("");
    setChosen(nights && !nights.to && day > nights.from ? { from: nights.from, to: day } : { from: day });
  };
  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    /* send the room, the nights and the name to your own booking system here */
    if (nights) setKey(`${new FormData(e.currentTarget).get("name")}, the key is on the hook from ${nice(nights.from)}. Paolo says hello.`);
  };

  return (
    <section>
      <div className="mid-w mid-pg">
        <h1>When are you coming?</h1>
        <div className="mid-stay">
          <div className="mid-cal">{today && nights ? <Calendar today={today} nights={nights} onPick={pick} /> : null}</div>
          <form className="mid-bill" onSubmit={book}>
            <label>
              Room
              <select
                name="room"
                value={id}
                onChange={(e) => {
                  setId(e.target.value);
                  setKey("");
                }}>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{`${r.name}, ${euro(r.price)}`}</option>
                ))}
              </select>
            </label>
            <label>
              Name
              <input name="name" required autoComplete="name" />
            </label>
            <div aria-live="polite">
              {key ? (
                <p style={{ fontSize: 21, padding: "14px 0" }}>{key}</p>
              ) : count && nights?.to ? (
                <>
                  <p className="mid-ln">
                    <span>{`${nice(nights.from)} to ${nice(nights.to)}`}</span>
                    <span>{`${count} night${count > 1 ? "s" : ""}`}</span>
                  </p>
                  <p className="mid-ln">
                    <span>{room.name}</span>
                    <span>{euro(full)}</span>
                  </p>
                  {off ? (
                    <p className="mid-ln">
                      <span>A week or more, 10% off</span>
                      <span>{`−${euro(off)}`}</span>
                    </p>
                  ) : null}
                  <p className="mid-ln mid-t">
                    <span>Total</span>
                    <span>{euro(full - off)}</span>
                  </p>
                </>
              ) : (
                <p className="mid-ln">Now pick the day you leave.</p>
              )}
            </div>
            <button className="mid-b" disabled={!count}>
              Book it
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

/** A month at a time, up to a year ahead. The first press is the day you come, the second the day you leave. */
function Calendar({ today, nights: { from, to }, onPick }: { today: Date; nights: Nights; onPick: (day: Date) => void }) {
  const [ahead, setAhead] = useState((from.getFullYear() - today.getFullYear()) * 12 + from.getMonth() - today.getMonth());
  const month = new Date(today.getFullYear(), today.getMonth() + ahead, 1),
    days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return (
    <>
      <div className="mid-top">
        <button type="button" aria-label="Month before" disabled={!ahead} onClick={() => setAhead(ahead - 1)}>
          ‹
        </button>
        <h2>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
        <button type="button" aria-label="Next month" disabled={ahead > 10} onClick={() => setAhead(ahead + 1)}>
          ›
        </button>
      </div>
      <div className="mid-g">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: (month.getDay() + 6) % 7 }, (_, i) => (
          <i key={i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const day = plus(month, i),
            end = +day === +from || +day === +(to ?? 0);
          return (
            <button
              key={+day}
              type="button"
              className={end ? "mid-end" : to && day > from && day < to ? "mid-in" : undefined}
              aria-label={nice(day)}
              aria-pressed={end}
              disabled={day < today}
              onClick={() => onPick(day)}>
              {i + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}
