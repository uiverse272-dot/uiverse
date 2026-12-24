"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { booking, care, type Booking } from "./data";

/** The next four days that aren't a Sunday, at two times each. */
const times = (today: Date) =>
  Array.from({ length: 6 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1))
    .filter((d) => d.getDay())
    .slice(0, 4)
    .map((d) => d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }))
    .flatMap((d) => [`${d}, 9:30`, `${d}, 16:00`]);

export function Visit() {
  const [step, setStep] = useKept("step", 0),
    [booked, setBooked] = useState(false),
    [got, setGot] = useKept("booking", booking);
  const today = useToday(),
    heading = useRef<HTMLHeadingElement>(null),
    moved = useRef(false);
  const at = booked ? 3 : step;
  const put = (part: Partial<Booking>) => setGot((b) => ({ ...b, ...part }));

  /* each step puts a screen reader on its question */
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [at]);
  const next = (e: FormEvent) => {
    e.preventDefault();
    moved.current = true;
    if (booked) setBooked(false);
    else if (step < 2) setStep(step + 1);
    else {
      /* send `got` to your own booking system here */
      setBooked(true);
      setStep(0);
    }
  };

  return (
    <section>
      <div className="tooth-book tooth-w tooth-pg">
        <div>
          <h1>Three small steps</h1>
          <p style={{ fontSize: 21, marginTop: 20, maxWidth: "32ch" }}>
            Takes about a minute. We&apos;ll ring only if something doesn&apos;t fit.
          </p>
        </div>
        <form className="tooth-card" onSubmit={next}>
          <div className="tooth-steps" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <i key={i} className={i <= at ? "tooth-on" : undefined} />
            ))}
          </div>
          <div>
            <h2 ref={heading} tabIndex={-1}>
              {["What do you need?", "When suits you?", "And you are?", "See you soon"][at]}
            </h2>
            {at === 0 ? <Pick options={care.map((c) => c.name)} value={got.need} onPick={(need) => put({ need })} /> : null}
            {at === 1 ? <Pick options={today ? times(today) : []} value={got.day} onPick={(day) => put({ day })} /> : null}
            {at === 2 ? (
              <>
                <label className="tooth-fld">
                  Your name
                  <input name="name" required autoComplete="name" value={got.name} onChange={(e) => put({ name: e.target.value })} />
                </label>
                <label className="tooth-fld">
                  Phone number
                  <input
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={got.phone}
                    onChange={(e) => put({ phone: e.target.value })}
                  />
                </label>
              </>
            ) : null}
            {at === 3 ? (
              <p
                style={{
                  fontSize: 21,
                  marginTop: 18,
                }}>{`${got.name}, you're down for a ${got.need.toLowerCase()} on ${got.day}. Eat something first and bring a friend if you like.`}</p>
            ) : null}
          </div>
          <div className="tooth-nav">
            <button
              type="button"
              hidden={at === 0 || at === 3}
              onClick={() => {
                moved.current = true;
                setStep(step - 1);
              }}>
              Back
            </button>
            <button className="tooth-b">{["Next", "Next", "Book it", "Book another"][at]}</button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Pick({ options, value, onPick }: { options: string[]; value: string; onPick: (option: string) => void }) {
  const group = useId();
  return (
    <fieldset className="tooth-pick">
      <legend className="tooth-vh">Choose one</legend>
      {options.map((o) => (
        <label key={o}>
          <input className="tooth-vh" type="radio" name={group} required checked={o === value} onChange={() => onPick(o)} />
          {o}
        </label>
      ))}
    </fieldset>
  );
}
