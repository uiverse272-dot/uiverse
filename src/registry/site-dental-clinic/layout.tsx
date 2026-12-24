import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function ToothLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-tooth" data-site lang="en">
      <header>
        <SiteLink className="tooth-logo" to="home">
          <svg viewBox="0 0 40 44" aria-hidden="true">
            <path
              d="M20 6C10-2 0 4 2 16c1 8 4 10 5 18 1 7 6 9 8 2 1-5 2-9 5-9s4 4 5 9c2 7 7 5 8-2 1-8 4-10 5-18C40 4 30-2 20 6z"
              fill="#fffdf7"
            />
          </svg>
          Soft Molar
        </SiteLink>
        <SiteLink to="care">Prices</SiteLink>
        <SiteLink to="team">Team</SiteLink>
        <SiteLink className="tooth-b" to="visit">
          Book a visit
        </SiteLink>
      </header>
      <main>{children}</main>
      <footer>
        <div className="tooth-w">
          <span>Soft Molar, 12 Quince Street, first floor</span>
          <span>Bad toothache tonight? Ring 0800 555 0118</span>
        </div>
      </footer>
    </div>
  );
}
