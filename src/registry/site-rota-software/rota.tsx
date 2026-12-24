"use client";

import { useState, type CSSProperties } from "react";
import { useKept } from "../_site/kept";
import { BUDGET, HOURS, crew, days, finish, missing, shifts, start, troubles, wages, worked } from "./plan";

const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

/** The product itself: tap a square to change a shift, or have the week finished. */
export function Rota() {
  const [plan, setPlan] = useKept("plan", start),
    [fresh, setFresh] = useState<string[]>([]);
  const wrong = troubles(plan),
    bad = wrong.flatMap((t) => t.cells),
    pay = wages(plan),
    over = pay > BUDGET;
  const short = days.map((_, d) => missing(plan, d)),
    gaps = short.flat().reduce((sum, m) => sum + m.n, 0),
    done = !wrong.length && !gaps;

  const tap = (person: number, day: number) => {
    setFresh([]);
    setPlan((now) => now.map((row, i) => (i === person ? row.map((shift, d) => (d === day ? (shift + 1) % shifts.length : shift)) : row)));
  };
  const fill = () => {
    const next = finish(plan);
    if (!next) return;
    /* only the squares that changed drop in */
    setFresh(next.flatMap((row, i) => row.flatMap((shift, d) => (shift && shift !== plan[i][d] ? [`${i}-${d}`] : []))));
    setPlan(next);
  };
  const says = wrong.length
    ? wrong[0].says + (wrong.length > 1 ? ` And ${wrong.length - 1} more.` : "")
    : over
      ? `That's ${pounds(pay - BUDGET)} over the budget.`
      : gaps
        ? `${gaps} ${gaps === 1 ? "shift" : "shifts"} still to fill.`
        : "Every shift covered, nobody cross, under budget. Off you go.";

  return (
    <div className="rota-w">
      <div className="rota-top">
        <h1>The rota&apos;s done. Go home.</h1>
        <div>
          <p>This is the real thing, with a café&apos;s week in it. Tap a square to change a shift, or let us finish it.</p>
          <button type="button" className="rota-btn" disabled={done} onClick={fill}>
            {done ? "Finished" : "Finish it for me"}
          </button>
        </div>
      </div>
      <div className="rota-app">
        <div className="rota-head">
          <h2 style={{ fontSize: 26 }}>Bellwether café, this week</h2>
          <div className="rota-key">
            <span style={{ "--c": "var(--open)" } as CSSProperties}>Open, 7 to 3</span>
            <span style={{ "--c": "var(--mid)" } as CSSProperties}>Middle, 10 to 6</span>
            <span style={{ "--c": "var(--close)" } as CSSProperties}>Close, 2 to 10</span>
          </div>
        </div>
        <div className="rota-scroll" tabIndex={0} role="region" aria-label="The rota">
          <table className="rota-rota">
            <thead>
              <tr>
                <th scope="col">
                  <span className="rota-vh">Name</span>
                </th>
                {days.map((d) => (
                  <th key={d} scope="col">
                    {d}
                  </th>
                ))}
                <th scope="col">Hours</th>
              </tr>
            </thead>
            <tbody>
              {crew.map((who, i) => (
                <tr key={who.name}>
                  <th scope="row">
                    {who.name}
                    <small>{who.job}</small>
                  </th>
                  {plan[i].map((shift, d) => {
                    const id = `${i}-${d}`,
                      clash = bad.includes(id);
                    return (
                      <td key={d}>
                        <button
                          type="button"
                          className={`rota-cell${clash ? " rota-bad" : ""}${fresh.includes(id) ? " rota-new" : ""}`}
                          data-s={shift}
                          style={{ "--d": `${d * 45 + i * 20}ms` } as CSSProperties}
                          aria-label={`${who.name}, ${days[d]}: ${shifts[shift] || "off"}${clash ? ", problem" : ""}`}
                          onClick={() => tap(i, d)}>
                          {shifts[shift]}
                        </button>
                      </td>
                    );
                  })}
                  <td>{worked(plan[i]) * HOURS}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="rota-need">
                <td style={{ textAlign: "left" }}>Still needed</td>
                {short.map((list, d) => (
                  <td key={d} className={list.length ? "rota-short" : "rota-full"}>
                    {list.length ? list.map((m) => `${m.n} ${shifts[m.shift].toLowerCase()}`).join(", ") : "Covered"}
                  </td>
                ))}
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="rota-sum">
          <div>
            <span className="rota-big">{pounds(pay)}</span> <span>{`of ${pounds(BUDGET)} for wages`}</span>
            <div className={over ? "rota-meter rota-over" : "rota-meter"}>
              <i style={{ "--v": `${Math.min(100, (pay / BUDGET) * 100)}%` } as CSSProperties} />
            </div>
          </div>
          <p className={`rota-says${wrong.length || over ? " rota-no" : gaps ? "" : " rota-good"}`} role="status">
            {says}
          </p>
        </div>
      </div>
    </div>
  );
}
