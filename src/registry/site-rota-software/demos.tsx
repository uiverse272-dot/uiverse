"use client";

import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { useKept } from "../_site/kept";

/** Each answer leads to another of these. */
const talks: { who: string; says: string; answers: [label: string, to: number][] }[] = [
  {
    who: "Lucho",
    says: "Can anyone take my Sunday close? My sister is getting married, again.",
    answers: [
      ["Offer to take it", 1],
      ["Not me", 3],
    ],
  },
  {
    who: "You",
    says: "You offered to take Sunday, 2 to 10. It fits: you're off on Monday morning.",
    answers: [
      ["Send to the manager", 2],
      ["Take it back", 0],
    ],
  },
  {
    who: "Agreed",
    says: "Sunday is yours, and Lucho has been told. The rota has already changed on everybody's phone.",
    answers: [["Start again", 0]],
  },
  { who: "Fine", says: "No hard feelings. Adaeze has been asked next, because she wanted more hours.", answers: [["Start again", 0]] },
];

export function Swap() {
  const [at, setAt] = useKept("talk", 0),
    box = useRef<HTMLDivElement>(null),
    { who, says, answers } = talks[at];
  const answer = (to: number) => {
    flushSync(() => setAt(to));
    box.current?.querySelector("button")?.focus();
  };
  return (
    <div ref={box} className="rota-demo" aria-live="polite">
      <div className="rota-note">
        <h3>{who}</h3>
        <p style={{ margin: 0, color: "var(--ink)" }}>{says}</p>
        <div className="rota-two">
          {answers.map(([label, to], i) => (
            <button key={label} type="button" className={i === 0 && answers.length > 1 ? "rota-y" : undefined} onClick={() => answer(to)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const two = (n: number) => String(n).padStart(2, "0");

/** Keeps counting while you look at the other pages. */
export function Clock() {
  const [since, setSince] = useKept("since", 0),
    [seconds, setSeconds] = useKept("seconds", 0),
    [note, setNote] = useKept("note", "Not started");
  useEffect(() => {
    if (!since) return;
    const tick = () => setSeconds(Math.floor((Date.now() - since) / 1000));
    tick();
    const every = setInterval(tick, 1000);
    return () => clearInterval(every);
  }, [since, setSeconds]);
  const punch = () => {
    const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    setSince(since ? 0 : Date.now());
    setNote(since ? `Stopped at ${now}. Saved.` : `Started at ${now}`);
  };
  return (
    <div className="rota-clock">
      <b>{`${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`}</b>
      <p style={{ margin: "0 auto 16px" }}>{note}</p>
      <button type="button" className="rota-btn" onClick={punch}>
        {since ? "Stop shift" : "Start shift"}
      </button>
    </div>
  );
}

const columns = [
  { name: "Hours worked", total: "1,104" },
  { name: "Holiday taken", total: "38" },
  { name: "Overtime", total: "12" },
  { name: "Tips", total: "£640" },
];

export function Payslip() {
  const [ticked, setTicked] = useKept("columns", ["Hours worked", "Holiday taken", "Overtime"]);
  const tick = (name: string) => setTicked((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  return (
    <div className="rota-note rota-slip">
      {columns.map((c) => (
        <div key={c.name}>
          <label style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 32, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={ticked.includes(c.name)}
              onChange={() => tick(c.name)}
              style={{ width: 21, height: 21, accentColor: "var(--close)" }}
            />
            {c.name}
          </label>
          <b>{c.total}</b>
        </div>
      ))}
      <div>
        <span role="status">
          {ticked.length
            ? `Your file has ${ticked.length} ${ticked.length === 1 ? "column" : "columns"}.`
            : "Tick at least one, or it's an empty file."}
        </span>
      </div>
    </div>
  );
}
