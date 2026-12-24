"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";

const FREE = 5,
  EACH = 2.5;

export function Pricing() {
  const [people, setPeople] = useKept("people", 12),
    id = useId(),
    price = people <= FREE ? 0 : people * EACH;
  return (
    <section>
      <div className="rota-w rota-pg">
        <h1>Pay for people, not features</h1>
        <p className="rota-lead">Everything is in the one plan. Up to five people it&apos;s free, and it stays free.</p>
        <div className="rota-price">
          <div className="rota-panel">
            <label
              htmlFor={id}
              style={{ fontSize: 20, fontWeight: 600 }}>{`${people} ${people === 1 ? "person" : "people"} on the rota`}</label>
            <input type="range" id={id} min="1" max="80" value={people} onChange={(e) => setPeople(+e.target.value)} />
            <p className="rota-n" aria-live="polite">
              {price ? `£${Number.isInteger(price) ? price : price.toFixed(2)}` : "Free"}
            </p>
            <p style={{ margin: "10px 0 24px", color: "var(--soft)" }}>
              {price
                ? "a month. That's £2.50 each, and nothing if they don't work that month."
                : "for as long as there are five of you or fewer."}
            </p>
            <SiteLink className="rota-btn" to="help">
              Start with your own week
            </SiteLink>
          </div>
          <div className="rota-panel">
            <h2 style={{ fontSize: 28, marginBottom: 12 }}>All of it, always</h2>
            <ul>
              <li>As many places and as many rotas as you like</li>
              <li>Swaps, clocking in, holidays and the payday file</li>
              <li>Your old rota moved over by a person called Agnes</li>
              <li>Take everything with you in one click if you leave</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
