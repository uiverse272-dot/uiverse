import type { CSSProperties } from "react";
import { ink } from "./art";

const people = [
  {
    name: "Maarja Ostberg",
    role: "Runs the company",
    colour: "#e9b93a",
    hair: "#7a3a1e",
    hairShape: "M55 80q-4-46 45-46t45 46l6 60h-22V84H71v56H49z",
    skin: "#e8b592",
  },
  {
    name: "Femi Adeyemi",
    role: "Engineering",
    colour: "#4b7f8c",
    hair: "#17110e",
    hairShape: "M62 72q0-34 38-34t38 34l-6-8H68z",
    skin: "#8a5638",
  },
  {
    name: "Joost de Wit",
    role: "Service crews",
    colour: "#ff4a1c",
    hair: "#d9c49a",
    hairShape: "M60 78q-6-40 40-42 46 2 40 42-8-22-40-22T60 78zM68 108q32 50 64 0v26q-32 26-64 0z",
    skin: "#f0c3a4",
  },
  {
    name: "Salma Nader",
    role: "New buildings",
    colour: "#8fa096",
    hair: "#3b2440",
    hairShape: "M50 150q-8-116 50-116t50 116h-20q8-70-30-84-38 14-30 84z",
    skin: "#d39c74",
  },
];

const history = [
  {
    year: "1931",
    text: "Aksel Ostberg fits a lift for a hatmaker who was tired of carrying boxes. He builds it from a pulley, a pram and a church bell.",
  },
  { year: "1954", text: "The first lift with a phone in it. People mostly used it to call home and say they'd be late." },
  { year: "1987", text: "Aksel's daughter Liis takes over and starts the round-the-clock repair line." },
  { year: "2009", text: "We cut twenty-three models to four. Repairs get faster by half." },
  { year: "2024", text: "Every new Ostberg lift puts power back in the building on its way down." },
];

export function People() {
  return (
    <section>
      <div className="lift-head">
        <h1>The people holding the cable</h1>
        <p className="lift-lead">Every director spends a week a year on call with an engineer. It keeps the meetings short.</p>
      </div>
      <div className="lift-ppl">
        {people.map((p) => (
          <div key={p.name}>
            <svg viewBox="0 0 200 220" style={{ "--c": p.colour } as CSSProperties} aria-hidden="true">
              <path d="M30 220q4-62 70-62t70 62z" fill={ink} />
              <path d="M84 130h32v36q-16 14-32 0z" fill={p.skin} />
              <path d="M66 76q0-28 34-28t34 28v26q0 36-34 36t-34-36z" fill={p.skin} />
              <path d={p.hairShape} fill={p.hair} />
              <circle cx="87" cy="94" r="3.5" />
              <circle cx="113" cy="94" r="3.5" />
              <path d="M90 116q10 8 20 0" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
            </svg>
            <h3>{p.name}</h3>
            <p>{p.role}</p>
          </div>
        ))}
      </div>
      <h2 style={{ marginBottom: 24 }}>How we got here</h2>
      <ol className="lift-years">
        {history.map((h) => (
          <li key={h.year}>
            <b>{h.year}</b>
            <span>{h.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
