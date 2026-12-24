"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { useToday } from "../_site/today";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** `who` it's for: s on your own, h with staff, c a company, v VAT registered. */
const dates = [
  { month: 1, day: 31, what: "Tax return and payment", who: "sh" },
  { month: 2, day: 7, what: "VAT for the last quarter", who: "v" },
  { month: 3, day: 31, what: "Company accounts due", who: "c" },
  { month: 4, day: 6, what: "New tax year starts", who: "shcv" },
  { month: 4, day: 19, what: "Last wages report", who: "h" },
  { month: 5, day: 7, what: "VAT", who: "v" },
  { month: 5, day: 31, what: "Give staff their yearly slips", who: "h" },
  { month: 7, day: 31, what: "Second tax payment", who: "sh" },
  { month: 8, day: 7, what: "VAT", who: "v" },
  { month: 9, day: 30, what: "Good month to send us the shoebox", who: "shcv" },
  { month: 10, day: 5, what: "Tell the tax office you've started", who: "s" },
  { month: 11, day: 7, what: "VAT", who: "v" },
  { month: 12, day: 24, what: "We close and eat", who: "shcv" },
];

const kinds = [
  { id: "", name: "Everyone" },
  { id: "s", name: "On my own" },
  { id: "h", name: "I have staff" },
  { id: "c", name: "A company" },
  { id: "v", name: "VAT registered" },
];

export function TaxYear() {
  const [kind, setKind] = useKept("kind", ""),
    group = useId(),
    now = useToday()?.getMonth();
  return (
    <section>
      <h1>Dates that matter</h1>
      <fieldset className="sums-kinds">
        <legend className="sums-vh">I am</legend>
        {kinds.map((k) => (
          <label key={k.id}>
            <input className="sums-vh" type="radio" name={group} checked={k.id === kind} onChange={() => setKind(k.id)} />
            {k.name}
          </label>
        ))}
      </fieldset>
      <div className="sums-yr">
        {months.map((m, i) => {
          const due = dates.filter((d) => d.month === i + 1);
          return (
            <div key={m}>
              <h2 className={i === now ? "sums-now" : undefined}>{m}</h2>
              <ul>
                {due.map((d) => (
                  <li key={d.day} className={d.who.includes(kind) ? undefined : "sums-no"}>
                    <b>{d.day}</b>
                    <span>{d.what}</span>
                  </li>
                ))}
                {due.length ? null : (
                  <li>
                    <b>-</b>
                    <span>Nothing. Go outside.</span>
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
