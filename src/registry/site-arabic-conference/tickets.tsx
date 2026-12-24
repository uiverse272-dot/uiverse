"use client";

import { useId, useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { ar, days, tickets } from "./data";
import { Letter, useDay } from "./days";

const MOST = 9;
const counted = (n: number) => (n === 1 ? "" : n === 2 ? "، تذكرتان" : `، ${ar(n)} تذاكر`);

export function Tickets() {
  const [day, setDay] = useDay(),
    [kind, setKind] = useKept("kind", "all"),
    [many, setMany] = useKept("many", 1),
    [name, setName] = useKept("name", ""),
    [thanks, setThanks] = useState(""),
    group = useId();
  const ticket = tickets.find((t) => t.id === kind) ?? tickets[0],
    one = ticket.id === "one";
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    /* send { kind, day, many, name } to your own address here */
    setThanks(`تم يا ${name}. احفظ التذكرة، ونراك عند باب المعمل.`);
  };
  return (
    <section>
      <div className="hiraf-w hiraf-pg">
        <h1>تذكرتك</h1>
        <div className="hiraf-buy">
          <form className="hiraf-sheet" onSubmit={send} onChange={() => setThanks("")}>
            <fieldset className="hiraf-opt">
              <legend className="hiraf-vh">نوع التذكرة</legend>
              {tickets.map((t) => (
                <label key={t.id}>
                  <span>
                    <input className="hiraf-vh" type="radio" name={`${group}kind`} checked={t.id === kind} onChange={() => setKind(t.id)} />
                    {t.name}
                    <small>{t.about}</small>
                  </span>
                  <b>{`${ar(t.price)} دينارًا`}</b>
                </label>
              ))}
            </fieldset>
            {one ? (
              <fieldset>
                <legend style={{ paddingTop: 18, fontWeight: 700 }}>أي يوم؟</legend>
                <div className="hiraf-one">
                  {days.map((d, i) => (
                    <label key={d.letter}>
                      <input
                        className="hiraf-vh"
                        type="radio"
                        name={`${group}day`}
                        aria-label={d.date}
                        checked={i === day}
                        onChange={() => setDay(i)}
                      />
                      {d.letter}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <div className="hiraf-row">
              <label>
                الاسم على التذكرة
                <input name="name" required autoComplete="name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <div className="hiraf-num" role="group" aria-label="عدد التذاكر">
                <button type="button" aria-label="زد تذكرة" disabled={many === MOST} onClick={() => setMany(many + 1)}>
                  +
                </button>
                <output aria-live="polite">{ar(many)}</output>
                <button type="button" aria-label="أنقص تذكرة" disabled={many === 1} onClick={() => setMany(many - 1)}>
                  −
                </button>
              </div>
            </div>
            <button className="hiraf-btn hiraf-ink">احجز</button>
            <p role="status" style={{ marginTop: 14 }}>
              {thanks}
            </p>
          </form>
          <div className="hiraf-tick" aria-hidden="true">
            <div>
              <h3>ملتقى الحرف</h3>
              <span>{one ? `${days[day].date} نوفمبر` : "١٢ إلى ١٤ نوفمبر"}</span>
              <span className="hiraf-n" style={{ marginTop: 14, fontSize: 24, fontWeight: 700, lineHeight: 1.5 }}>
                {name || "اسمك هنا"}
              </span>
              <span className="hiraf-t">{`${ar(ticket.price * many)} دينارًا`}</span>
              <span>{ticket.name + counted(many)}</span>
            </div>
            <div className="hiraf-s">{one ? <Letter day={day} /> : days.map((d, i) => <Letter key={d.letter} day={i} />)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
