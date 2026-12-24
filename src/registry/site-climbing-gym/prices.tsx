"use client";

import { useKept } from "../_site/kept";

const ways = [
  { name: "Single tickets", about: "€14 each time", cost: (visits: number) => visits * 14 },
  { name: "Ten-pack", about: "€115, never runs out of date", cost: (visits: number) => visits * 11.5 },
  { name: "Monthly", about: "€49, come as often as you like", cost: () => 49 },
];

export function Prices() {
  const [visits, setVisits] = useKept("visits", 3),
    low = Math.min(...ways.map((w) => w.cost(visits)));
  return (
    <section>
      <div className="climb-w climb-pg">
        <h1>The cheapest way in</h1>
        <p>Say how often you&apos;ll really come. We&apos;ll tell you what costs least, even when it&apos;s the small ticket.</p>
        <div className="climb-cost">
          <div>
            <output>
              <b className="climb-big">{visits}</b>
              {` ${visits === 1 ? "visit" : "visits"} a month`}
            </output>
            <input type="range" min="1" max="16" value={visits} aria-label="Visits a month" onChange={(e) => setVisits(+e.target.value)} />
            <p style={{ marginTop: 22, color: "var(--dim)", maxWidth: "44ch" }}>
              Under 12s climb for half. Students and anyone out of work pay the ten-pack price on a single ticket. Just say so at the desk.
            </p>
          </div>
          <ul className="climb-ways">
            {ways.map((w) => {
              const cost = w.cost(visits);
              return (
                <li key={w.name} className={cost === low ? "climb-best" : undefined}>
                  <span>
                    <h3>{cost === low ? `${w.name}, take this one` : w.name}</h3>
                    <small>{w.about}</small>
                  </span>
                  <span className="climb-big">{`€${Number.isInteger(cost) ? cost : cost.toFixed(2)}`}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
