"use client";

import { useEffect, useRef } from "react";
import { SiteLink } from "../_site/router";
import { rooms } from "./data";

/** Every room. With `item`, the page opens at that one. */
export function Rooms({ item }: { item?: string }) {
  const picked = useRef<HTMLElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => picked.current?.scrollIntoView({ block: "center" }));
    return () => cancelAnimationFrame(frame);
  }, [item]);
  return (
    <section>
      <div className="mid-w mid-pg">
        <h1>Pick your view</h1>
        <div className="mid-rooms">
          {rooms.map((r) => (
            <article key={r.id} ref={r.id === item ? picked : undefined} className="mid-room">
              {r.art}
              <div>
                <h2>{r.name}</h2>
                <p>{r.about}</p>
                <b>{`€${r.price} a night`}</b>
                <SiteLink className="mid-b" to={`stay/${r.id}`}>
                  Choose this room
                </SiteLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
