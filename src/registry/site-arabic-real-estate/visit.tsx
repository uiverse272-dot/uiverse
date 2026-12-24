"use client";

import { useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";
import { bedrooms, flats } from "./data";

const FRIDAY = 5;
/** The next six days the office is open. */
const openDays = (today: Date) =>
  Array.from({ length: 9 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1))
    .filter((d) => d.getDay() !== FRIDAY)
    .slice(0, 6)
    .map((d) => d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" }));

export function Visit() {
  const today = useToday(),
    [flat, setFlat] = useKept("flat", "b4"),
    [thanks, setThanks] = useState("");
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const visit = new FormData(e.currentTarget);
    /* send `visit` to your own address here */
    setThanks(
      `شكرًا ${visit.get("name")}. ننتظرك يوم ${visit.get("day")} الساعة ${visit.get("hour")} عند ${flats.find((f) => f.id === flat)?.name}.`,
    );
  };
  return (
    <section>
      <div className="shurfa-w shurfa-pg">
        <h1>تعال وافتح الشبابيك</h1>
        <p className="shurfa-lead">الزيارة نصف ساعة. جرّب ضغط الماء، واسمع الشارع من غرفة النوم، ولا تستعجل.</p>
        <form className="shurfa-form" onSubmit={send}>
          <label className="shurfa-all">
            الشقة
            <select name="flat" value={flat} onChange={(e) => setFlat(e.target.value)}>
              {flats.map((f) => (
                <option key={f.id} value={f.id}>{`${f.name}، ${bedrooms[f.beds]}`}</option>
              ))}
            </select>
          </label>
          <label>
            اليوم<select name="day">{today && openDays(today).map((d) => <option key={d}>{d}</option>)}</select>
          </label>
          <label>
            الساعة
            <select name="hour">
              <option>١٠ صباحًا</option>
              <option>١٢ ظهرًا</option>
              <option>٥ مساءً</option>
              <option>٧ مساءً</option>
            </select>
          </label>
          <label>
            الاسم
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            الهاتف
            <input name="phone" type="tel" required autoComplete="tel" dir="ltr" style={{ textAlign: "right" }} />
          </label>
          <button className="shurfa-btn shurfa-all" style={{ justifySelf: "start" }}>
            أكّد الزيارة
          </button>
          <p className={thanks ? "shurfa-all shurfa-ok" : "shurfa-all"} role="status">
            {thanks}
          </p>
        </form>
      </div>
    </section>
  );
}
