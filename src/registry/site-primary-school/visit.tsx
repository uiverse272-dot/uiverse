"use client";

import { useState, type FormEvent } from "react";
import { useToday } from "../_site/today";
import { useAge } from "./ages";
import { long, schoolYear } from "./calendar";

/** Reception starts in the September after a fourth birthday. The cut-off is 31 August. */
const starts = (born: Date) => born.getFullYear() + 4 + (born.getMonth() >= 8 ? 1 : 0);

/** The next six Tuesdays and Thursdays, from three days away. */
const mornings = (today: Date) =>
  Array.from({ length: 40 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 3))
    .filter((d) => d.getDay() === 2 || d.getDay() === 4)
    .slice(0, 6)
    .map((d) => `${long(d)}, 9:30`);

export function Visit() {
  const today = useToday(),
    [, setAge] = useAge(),
    [birthday, setBirthday] = useState(""),
    [booked, setBooked] = useState("");
  const born = birthday ? new Date(`${birthday}T00:00`) : null,
    known = born && today && born <= today ? born : null;
  const pick = (value: string) => {
    setBirthday(value);
    setBooked("");
    const day = new Date(`${value}T00:00`);
    if (!today || !(day <= today)) return;
    /* the rest of the site turns to the nearest age */
    const year = schoolYear(today) - starts(day);
    if (year >= 0 && year < 7) setAge(year < 2 ? 0 : year < 5 ? 1 : 2);
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const visit = new FormData(e.currentTarget);
    /* send `visit` to your own address here */
    setBooked(
      `${visit.get("name")}, we've got you down for ${visit.get("morning")}. Ring the bell by the green door and bring your child if you can.`,
    );
  };
  return (
    <section>
      <div className="tallow-w tallow-pg">
        <h1>Come on an ordinary morning</h1>
        <div className="tallow-go">
          <form onSubmit={send}>
            <label>
              Child&apos;s birthday
              <input
                type="date"
                name="birthday"
                required
                max={today?.toLocaleDateString("en-CA")}
                value={birthday}
                onChange={(e) => pick(e.target.value)}
              />
            </label>
            <label>
              Which morning suits you?<select name="morning">{today && mornings(today).map((m) => <option key={m}>{m}</option>)}</select>
            </label>
            <label>
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label>
              Email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <button className="tallow-btn">Put us down</button>
          </form>
          <div className="tallow-tell" aria-live="polite">
            {booked ? (
              <>
                <h2>See you then</h2>
                <p>{booked}</p>
              </>
            ) : (
              <Place start={known && starts(known)} now={today ? schoolYear(today) : 0} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Which class a child would join, from the September they start in and the school year it is now. */
function Place({ start, now }: { start: number | null; now: number }) {
  if (start === null)
    return (
      <>
        <h2>When would they start?</h2>
        <p>Put in a birthday and we&apos;ll work it out. It&apos;s the question everybody asks first.</p>
      </>
    );
  const year = now - start;
  if (year < 0)
    return (
      <>
        <h2>{`September ${start}`}</h2>
        <p>{`That's when they'd start in Reception. Ask for a place by 15 January ${start}, and visit any time before.`}</p>
      </>
    );
  if (year > 6)
    return (
      <>
        <h2>All grown up</h2>
        <p>They&apos;d be past Year 6, which is where we stop. Come anyway if there&apos;s a little one behind them.</p>
      </>
    );
  return (
    <>
      <h2>{`${year ? `Year ${year}` : "Reception"}, now`}</h2>
      <p>They&apos;d join the class that&apos;s already here. We keep a short waiting list, and a visit is the best way onto it.</p>
    </>
  );
}
