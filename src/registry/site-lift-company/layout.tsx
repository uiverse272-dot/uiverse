"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import { SiteLink, useSite } from "../_site/router";
import "./site.css";

const floors = [
  { id: "lobby", name: "Lobby" },
  { id: "lifts", name: "Lifts" },
  { id: "projects", name: "Projects" },
  { id: "people", name: "People" },
  { id: "contact", name: "Contact" },
];

/** The panel of floor buttons, and the page beside it. */
export function LiftLayout({ children }: { children: ReactNode }) {
  const { page } = useSite();
  const floor = Math.max(
    0,
    floors.findIndex((f) => f.id === page),
  );
  const [ride, setRide] = useState({ at: floor, down: false });
  if (ride.at !== floor) setRide({ at: floor, down: floor < ride.at });

  /* the pages slide the way the lift goes; the browser draws that slide on <html> */
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("lift-down", ride.down);
    return () => document.documentElement.classList.remove("lift-down");
  }, [ride.down]);

  return (
    <div className="uv-lift" data-site lang="en">
      <nav className="lift-panel" aria-label="Floors">
        <div className="lift-led" aria-hidden="true">
          <svg viewBox="0 0 20 24" style={ride.down ? { transform: "rotate(180deg)" } : undefined}>
            <path d="M10 1l9 13H1z" />
          </svg>
          <span>{floor}</span>
        </div>
        <ul>
          {floors.map((f, i) => (
            <li key={f.id}>
              <SiteLink to={f.id}>
                <i>{i}</i>
                {f.name}
              </SiteLink>
            </li>
          ))}
        </ul>
      </nav>
      <main>{children}</main>
    </div>
  );
}
