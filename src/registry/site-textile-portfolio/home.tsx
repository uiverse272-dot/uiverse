"use client";

import type { CSSProperties } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { tile, works } from "./data";

export function Home() {
  /* the bolt you open, or came back from, unrolls into the page */
  const [last, setLast] = useKept("last", works[0].id);
  return (
    <section>
      <div className="cloth-bolts">
        {works.map((w) => (
          <SiteLink
            key={w.id}
            className="cloth-bolt"
            to={`work/${w.id}`}
            onClick={() => setLast(w.id)}
            style={{ "--s": `${w.size}px`, "--img": tile(w), viewTransitionName: last === w.id ? "cloth" : undefined } as CSSProperties}>
            <span>{w.name}</span>
          </SiteLink>
        ))}
      </div>
      <div className="cloth-hi">
        <h1>I draw things that repeat</h1>
        <p>Cloth for coats, curtains, ferries and one very patient circus. Working from a former net loft in Vlissingen.</p>
      </div>
    </section>
  );
}
