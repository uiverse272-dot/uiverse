"use client";

import { useState } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { booking } from "./data";
import { Mouth, spots, type Spot } from "./mouth";

const line = { fill: "none", stroke: "#1d2350", strokeWidth: 4, strokeLinecap: "round" } as const;

/** The row of teeth along the bottom, by their mouths. */
const faces = ["smile", "grin", "flat", "cross", "oh", "smile", "grin", "crooked", "smile", "flat", "grin"] as const;
const mouths = {
  smile: <path d="M40 66q10 9 20 0" {...line} />,
  grin: <path d="M38 66q12 16 24 0z" fill="#1d2350" />,
  flat: <path d="M42 70h16" {...line} />,
  cross: (
    <>
      <path d="M40 66q10 9 20 0" {...line} />
      <path d="M28 44l12 4M72 44l-12 4" {...line} />
    </>
  ),
  oh: <circle cx="50" cy="70" r="6" fill="#1d2350" />,
  crooked: <path d="M42 68q8 6 16-2" {...line} />,
};

export function Home() {
  const [sore, setSore] = useState<Spot>(),
    [, setBooking] = useKept("booking", booking);
  const spot = sore && spots[sore];
  const pick = (next: Spot) => {
    setSore(next);
    setBooking((b) => ({ ...b, need: spots[next].need }));
  };
  return (
    <section className="tooth-home">
      <div className="tooth-hero">
        <h1>The dentist, but you&apos;ll be fine</h1>
        <p>We say what we&apos;re about to do, what it costs, and stop when you lift your hand. Every time.</p>
        <SiteLink className="tooth-b" to="visit">
          Book a visit
        </SiteLink>
        <div className="tooth-jaw" aria-hidden="true">
          {faces.map((face, i) => (
            <svg key={i} viewBox="0 0 100 120">
              <path d="M50 14C26-6 2 8 6 40c2 22 8 28 8 80h72c0-52 6-58 8-80C98 8 74-6 50 14z" fill="#fffdf7" />
              <circle cx="36" cy="54" r="4" fill="#1d2350" />
              <circle cx="64" cy="54" r="4" fill="#1d2350" />
              {mouths[face]}
              {i % 3 === 1 ? (
                <g fill="#ffc2bd">
                  <circle cx="26" cy="66" r="7" />
                  <circle cx="74" cy="66" r="7" />
                </g>
              ) : null}
            </svg>
          ))}
        </div>
      </div>
      <div className="tooth-milk">
        <div className="tooth-w tooth-hurt">
          <Mouth sore={sore} onPick={pick} />
          <div className="tooth-ans" aria-live="polite">
            <h2>{spot ? spot.name : "Where does it hurt?"}</h2>
            <p>
              {spot
                ? spot.about
                : "Tap the spot. We'll tell you what it often is and how long it takes. If nothing hurts, come for a check-up and collect the sticker."}
            </p>
            {spot ? <SiteLink className="tooth-b" to="visit">{`Book, ${spot.need.toLowerCase()}`}</SiteLink> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
