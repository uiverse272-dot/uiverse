"use client";

import { useId, type CSSProperties } from "react";
import { useKept } from "../_site/kept";

const hue = { New: "var(--open)", Better: "#a8e6c4", Fixed: "#ffc4ab" };
type Kind = keyof typeof hue;
const log: { date: string; kind: Kind; title: string; about: string }[] = [
  {
    date: "2 December",
    kind: "New",
    title: "Swaps say why not",
    about: "If a swap would break a rule, the phone now says which one, in words.",
  },
  {
    date: "18 November",
    kind: "Fixed",
    title: "The clock change",
    about: "Night shifts on the last Sunday of October were an hour short. We've corrected them and written to everyone affected.",
  },
  {
    date: "4 November",
    kind: "Better",
    title: "Faster on old phones",
    about: "The week opens in under a second on a phone from 2017. We bought one to be sure.",
  },
  {
    date: "21 October",
    kind: "New",
    title: "Holidays on the rota",
    about: "Days off show as you plan, so you stop putting Adaeze on a beach and a counter at once.",
  },
  { date: "7 October", kind: "Fixed", title: "Names with two capitals", about: "McAllister is McAllister again. Sorry, all McAllisters." },
  {
    date: "23 September",
    kind: "Better",
    title: "Print it anyway",
    about: "A clean page for the fridge door, because some kitchens will always want one.",
  },
];
const kinds = ["All", "New", "Better", "Fixed"] as const;

export function News() {
  const [kind, setKind] = useKept<(typeof kinds)[number]>("kind", "All"),
    group = useId();
  return (
    <section>
      <div className="rota-w rota-pg">
        <h1>What&apos;s new</h1>
        <p className="rota-lead">Small things, often. The fixes are here too, because you noticed them first.</p>
        <fieldset className="rota-pickr">
          <legend className="rota-vh">Show</legend>
          {kinds.map((k) => (
            <label key={k}>
              <input className="rota-vh" type="radio" name={group} checked={k === kind} onChange={() => setKind(k)} />
              {k}
            </label>
          ))}
        </fieldset>
        <ul className="rota-log">
          {log
            .filter((l) => kind === "All" || l.kind === kind)
            .map((l) => (
              <li key={l.date}>
                <time>{l.date}</time>
                <span className="rota-tag" style={{ "--c": hue[l.kind] } as CSSProperties}>
                  {l.kind}
                </span>
                <div>
                  <h3>{l.title}</h3>
                  <p>{l.about}</p>
                </div>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
