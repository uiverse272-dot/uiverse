"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { ar } from "./data";

const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  CLOSED = 5;
const sizes = [1, 2, 3, 4, 5, 6, 8],
  hours = [1, 3, 6, 7, 8, 9, 10];
const guests = (n: number) => (n === 1 ? "شخص واحد" : n === 2 ? "شخصين" : `${ar(n)} أشخاص`);

/** A sample that makes some hours full. Ask your own booking system here. */
const isFull = (hour: number, day: number, people: number) => (hour * 7 + day * 3 + people) % 5 === 0;

export function Book() {
  const today = useToday(),
    [people, setPeople] = useKept("people", 2),
    [pickedDay, setDay] = useKept<number | null>("day", null),
    [pickedHour, setHour] = useKept<number | null>("hour", null),
    [thanks, setThanks] = useState("");
  /* the next seven days */
  const days = today ? Array.from({ length: 7 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1)) : [];
  const day = pickedDay ?? days.findIndex((d) => d.getDay() !== CLOSED),
    date = days[day];
  /* keep the hour when it's still free, or offer the first one in the evening */
  const free = hours.filter((h) => !isFull(h, day, people)),
    hour = pickedHour !== null && free.includes(pickedHour) ? pickedHour : (free.find((h) => h >= 7) ?? free[0]);
  const short = (d: Date) => `${ar(d.getDate())}/${ar(d.getMonth() + 1)}`;

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const booking = new FormData(e.currentTarget);
    /* send `booking`, with people, date and hour, to your own address here */
    setThanks(`أهلًا ${booking.get("name")}، مكانك محفوظ. تعال جائعًا.`);
  };
  return (
    <section>
      <div className="simat-w simat-pg">
        <h1>نحجز لك مكانًا</h1>
        <form className="simat-book" onSubmit={send} onChange={() => setThanks("")}>
          <div>
            <Options legend="كم أنتم؟" value={people} onPick={setPeople} options={sizes.map((n) => ({ value: n, name: ar(n) }))} />
            <Options
              legend="أي يوم؟"
              value={day}
              onPick={setDay}
              options={days.map((d, i) => ({
                value: i,
                name: (
                  <>
                    {weekdays[d.getDay()]}
                    <small>{short(d)}</small>
                  </>
                ),
                off: d.getDay() === CLOSED,
              }))}
            />
            <Options
              legend="أي ساعة؟"
              value={hour}
              onPick={setHour}
              options={date ? hours.map((h) => ({ value: h, name: `${ar(h)}:٠٠`, off: !free.includes(h) })) : []}
            />
            <div className="simat-tx">
              <label>
                الاسم
                <input name="name" required autoComplete="name" />
              </label>
              <label>
                الهاتف
                <input name="phone" type="tel" required autoComplete="tel" dir="ltr" style={{ textAlign: "right" }} />
              </label>
            </div>
          </div>
          <div className="simat-plan">
            <h2>حجزك</h2>
            <p aria-live="polite">
              {thanks || (date && `طاولة لـ${guests(people)}، يوم ${weekdays[date.getDay()]} ${short(date)}، الساعة ${ar(hour)}.`)}
            </p>
            <button className="simat-btn" style={{ marginTop: 22 }}>
              أكّد الحجز
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Options({
  legend,
  options,
  value,
  onPick,
}: {
  legend: string;
  options: { value: number; name: ReactNode; off?: boolean }[];
  value: number;
  onPick: (value: number) => void;
}) {
  const group = useId();
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="simat-opts">
        {options.map((o) => (
          <label key={o.value}>
            <input
              className="simat-vh"
              type="radio"
              name={group}
              checked={o.value === value}
              disabled={o.off}
              onChange={() => onPick(o.value)}
            />
            {o.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
