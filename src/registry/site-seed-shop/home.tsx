"use client";

import type { CSSProperties } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { months, seeds } from "./data";
import { Packet, Tile } from "./packet";

const fan = [3, 0, 6, 4, 1].map((n) => seeds[n]);

export function Home() {
  const [month, setMonth] = useKept("month", 4),
    soon = seeds.filter((s) => month >= s.from && month <= s.to).slice(0, 4);
  return (
    <section className="seed-home">
      <div className="seed-hero seed-w" style={{ maxWidth: "none" }}>
        <div>
          <h1>Dinner starts in a paper packet</h1>
          <p>Seeds for balconies, back steps and actual gardens. Saved by hand, posted on Mondays.</p>
          <SiteLink className="seed-btn" to="shop">
            Browse the seeds
          </SiteLink>
        </div>
        <div className="seed-fan">
          {fan.map((s, i) => (
            <SiteLink key={s.id} to={`seed/${s.id}`} aria-label={s.name} style={{ "--r": `${(i - 2) * 13}deg` } as CSSProperties}>
              <Packet seed={s} />
            </SiteLink>
          ))}
        </div>
      </div>
      <div className="seed-now seed-w">
        <h2>What can go in this month?</h2>
        <p>Pick a month. We&apos;ll only show what&apos;s worth sowing.</p>
        <div className="seed-yr" role="group" aria-label="Month">
          {months.map((m, i) => (
            <button key={m} type="button" aria-pressed={i + 1 === month} onClick={() => setMonth(i + 1)}>
              {m}
            </button>
          ))}
        </div>
        <div className="seed-grid">
          {soon.map((s) => (
            <Tile key={s.id} seed={s} />
          ))}
          {soon.length ? null : (
            <p
              style={{
                gridColumn: "1/-1",
                fontSize: 20,
              }}>{`Nothing to sow in ${months[month - 1]}. Sharpen your spade, drink something hot and come back in February.`}</p>
          )}
        </div>
      </div>
      <div className="seed-swear">
        <div className="seed-w">
          <div>
            <h2>They come up</h2>
            <p>If fewer than half sprout, we send more. You don&apos;t have to post us the dead ones.</p>
          </div>
          <div>
            <h2>Save your own</h2>
            <p>Nothing we sell is a hybrid, so next year&apos;s seed is already growing on your plant.</p>
          </div>
          <div>
            <h2>Paper all through</h2>
            <p>Packet, padding and tape can go on the compost. The stamp too, if you&apos;re patient.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
