"use client";

import { useId, type CSSProperties } from "react";
import { SiteLink } from "../_site/router";
import { Wall, lines, useClimber } from "./wall";

const names = { w: "White", b: "Blue", g: "Green", p: "Pink", y: "Yellow" };

export function Home() {
  const { route, climb, pose } = useClimber(),
    group = useId();
  return (
    <section>
      <div className="climb-w climb-hero">
        <div className="climb-say">
          <h1>Pick a colour and go up</h1>
          <p>That&apos;s the whole sport. The holds of one route share one colour, and the number says how hard it is. Try one.</p>
          <fieldset>
            <legend className="climb-vh">Choose a route</legend>
            <div className="climb-pick">
              {lines.map((l, i) => (
                <label key={l.colour} style={{ "--c": `var(--${l.colour})` } as CSSProperties}>
                  <input
                    className="climb-vh"
                    type="radio"
                    name={group}
                    aria-label={`${names[l.colour]}, grade ${l.grade}`}
                    checked={i === route}
                    onChange={() => climb(i)}
                  />
                  {l.grade}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="climb-beta" aria-live="polite">
            {lines[route].about}
          </p>
          <SiteLink className="climb-btn" to="first">
            Plan a first visit
          </SiteLink>
        </div>
        <Wall route={route} pose={pose} />
      </div>
      <div className="climb-strip">
        <div className="climb-w">
          <div>
            <h2>Never climbed?</h2>
            <p>
              Most people here hadn&apos;t either. Shoes and a half-hour lesson come with your first ticket.{" "}
              <SiteLink to="first">What happens on day one</SiteLink>
            </p>
          </div>
          <div>
            <h2>New routes on Tuesday</h2>
            <p>
              We strip one wall a week and set it again, so there is always something you haven&apos;t fallen off.{" "}
              <SiteLink to="routes">See what&apos;s up</SiteLink>
            </p>
          </div>
          <div>
            <h2>Climb with company</h2>
            <p>
              Classes for beginners, for over-fifties, for children, and for people who are stuck on the same move.{" "}
              <SiteLink to="classes">This week&apos;s classes</SiteLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
