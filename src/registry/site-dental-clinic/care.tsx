"use client";

import { useKept } from "../_site/kept";
import { care } from "./data";

export function Prices() {
  const [insured, setInsured] = useKept("insured", false);
  return (
    <section>
      <div className="tooth-w tooth-pg">
        <h1>What it costs</h1>
        <label className="tooth-sw">
          <input type="checkbox" role="switch" checked={insured} onChange={(e) => setInsured(e.target.checked)} />I have insurance
        </label>
        <ul className="tooth-price">
          {care.map((c) => (
            <li key={c.name}>
              <h3>{c.name}</h3>
              <p>{c.about}</p>
              <span>{`${c.minutes} minutes`}</span>
              <b>
                {insured ? (
                  <>
                    <s>{`€${c.price}`}</s>
                    {`€${Math.round(c.price * c.insured)}`}
                  </>
                ) : (
                  `€${c.price}`
                )}
              </b>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 22, maxWidth: "56ch" }}>
          If we find something extra, we tell you the price first and you can go home and think. Nobody has ever been cross about that.
        </p>
      </div>
    </section>
  );
}
