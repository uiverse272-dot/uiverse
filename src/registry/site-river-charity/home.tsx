"use client";

import { useId, useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";
import { River } from "./river";

/** What a gift buys, as long as it's less than `under` pounds. */
const buys = [
  { under: 1, what: "Nothing yet. The trolley is staying where it is." },
  { under: 5, what: "A pair of gloves. Someone's thumbs say thank you." },
  { under: 12, what: "Soup for a cold Saturday crew, with bread." },
  { under: 25, what: "A litter picker that will outlive most of us." },
  { under: 45, what: "Chest waders, second hand, only slightly haunted." },
  { under: 70, what: "A morning with the winch. That's one trolley, sometimes two." },
  { under: 100, what: "Skip hire for a whole clean-up day." },
  { under: 101, what: "A water test kit, so we can prove the fish are right to come back." },
];

export function Home() {
  const [pounds, setPounds] = useKept("gift", 15),
    [said, setSaid] = useState(""),
    id = useId();
  const give = (e: FormEvent) => {
    e.preventDefault();
    /* open your payment page here */
    setSaid(pounds ? "Thank you. The heron saw that." : "Slide it a little to the right first.");
  };
  return (
    <section>
      <div className="ebb-w ebb-hero">
        <h1>Somebody has to pull out the trolleys</h1>
        <p>We&apos;re 340 people in rubber trousers. Since 2014 we&apos;ve lifted 61 tonnes out of eleven miles of river.</p>
      </div>
      <River given={pounds} />
      <div className="ebb-give">
        <div className="ebb-w">
          <div>
            <p className="ebb-amt">
              £<span>{pounds}</span>
            </p>
            <p className="ebb-buys" aria-live="polite">
              {buys.find((b) => pounds < b.under)?.what}
            </p>
          </div>
          <form onSubmit={give}>
            <label htmlFor={id}>Slide to give, and watch the river</label>
            <input
              id={id}
              type="range"
              min="0"
              max="100"
              value={pounds}
              aria-valuetext={`£${pounds}`}
              onChange={(e) => setPounds(+e.target.value)}
            />
            <div className="ebb-ticks">
              {[5, 15, 40, 100].map((n) => (
                <button key={n} type="button" onClick={() => setPounds(n)}>{`£${n}`}</button>
              ))}
            </div>
            <button className="ebb-b">{pounds ? `Give £${pounds}` : "Give something"}</button>
            <p role="status" style={{ marginTop: 14 }}>
              {said}
            </p>
          </form>
        </div>
      </div>
      <div className="ebb-w ebb-trio">
        <div>
          <h2>We wade in</h2>
          <p>Every second Saturday, whatever the sky is doing. Boots, gloves and soup are ours to bring.</p>
        </div>
        <div>
          <h2>We write it down</h2>
          <p>Each bag is weighed and each odd shoe is logged, so the council can&apos;t say it isn&apos;t that bad.</p>
        </div>
        <div>
          <h2>We go upstream</h2>
          <p>We ask the car park to get lids for its bins. It works more often than you&apos;d think.</p>
        </div>
      </div>
    </section>
  );
}
