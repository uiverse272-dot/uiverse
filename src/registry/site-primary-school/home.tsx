"use client";

import { SiteLink } from "../_site/router";
import { AgePicker, useAge } from "./ages";
import { Blocks } from "./blocks";

/** What each age builds. */
const made = [
  "At four it's a house. Two friends, one roof, and a long talk about who lives there.",
  "At seven it's a castle with a bridge, because somebody asked what happens if the drawbridge is stuck.",
  "At ten it's a tower, drawn first, measured twice, and taller than the teacher said it could be.",
];

export function Home() {
  const [age] = useAge();
  return (
    <section>
      <div className="tallow-w tallow-hero">
        <div>
          <h1>How old is your child?</h1>
          <p>Same blocks, bigger ideas. Pick an age and the whole site will talk about that year.</p>
          <AgePicker />
          <p className="tallow-made" aria-live="polite" style={{ marginTop: 44 }}>
            {made[age]}
          </p>
          <SiteLink className="tallow-btn" to="day">
            See their day
          </SiteLink>
        </div>
        <Blocks age={age} label={`Building blocks. ${made[age]}`} />
      </div>
      <div className="tallow-floor">
        <div className="tallow-w">
          <div>
            <h2>Small on purpose</h2>
            <p>One class in each year. Every adult here knows every name, and usually the name of the cat.</p>
          </div>
          <div>
            <h2>Mud is fine</h2>
            <p>We go out every day in every weather. Send boots, and don&apos;t send the good coat.</p>
          </div>
          <div>
            <h2>Come and look</h2>
            <p>
              An ordinary morning, with nothing tidied up for you. <SiteLink to="visit">Choose a morning</SiteLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
