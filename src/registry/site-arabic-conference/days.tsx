"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { days } from "./data";

/** Which of the `days` is picked, on every page. The layout colours the site with it. */
export const useDay = () => useKept("day", 0);

export function DayPicker({ label }: { label: string }) {
  const [day, setDay] = useDay(),
    group = useId();
  return (
    <div className="hiraf-days" role="radiogroup" aria-label={label}>
      {days.map((d, i) => (
        <label key={d.letter}>
          <input className="hiraf-vh" type="radio" name={group} checked={i === day} onChange={() => setDay(i)} />
          <b aria-hidden="true">{d.letter}</b>
          <span>{d.date}</span>
        </label>
      ))}
    </div>
  );
}

/** Where the dots of ب, ت and ث sit from the middle. Always three: the spare ones hide behind another. */
const dots = [
  [
    [0, 262],
    [0, 262],
    [0, 262],
  ],
  [
    [-52, -222],
    [52, -222],
    [52, -222],
  ],
  [
    [-52, -186],
    [52, -186],
    [0, -262],
  ],
];

/** The letter of a day. Change `day` and its dots move. */
export function Letter({ day }: { day: number }) {
  return (
    <svg className="hiraf-letter" viewBox="0 0 760 640" aria-hidden="true">
      <path d="M684 196v76q0 98-104 98H180Q76 370 76 272v-52" />
      {dots[day].map(([x, y], i) => (
        <rect key={i} x="-35" y="-35" width="70" height="70" style={{ transform: `translate(${380 + x}px,${300 + y}px) rotate(45deg)` }} />
      ))}
    </svg>
  );
}
