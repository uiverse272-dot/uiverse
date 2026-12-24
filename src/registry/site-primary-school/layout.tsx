import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function SchoolLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-tallow" data-site lang="en">
      <header>
        <div className="tallow-w">
          <SiteLink className="tallow-logo" to="home">
            <svg viewBox="0 0 48 40" aria-hidden="true">
              <path d="M0 40V20h20v20z" fill="#1f5bd8" />
              <path d="M0 20L10 4l10 16z" fill="#e2392b" />
              <path d="M24 40a12 12 0 0 1 24 0z" fill="#ffc51f" />
            </svg>
            Tallow Lane
          </SiteLink>
          <nav aria-label="Main">
            <SiteLink to="day">A day</SiteLink>
            <SiteLink to="learn">Learning</SiteLink>
            <SiteLink to="dates">Dates</SiteLink>
            <SiteLink to="visit">Visit</SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="tallow-w">
          <span>Tallow Lane School, for ages 4 to 11</span>
          <span>Gate opens at 8:40. The hedgehog is called Kevin.</span>
        </div>
      </footer>
    </div>
  );
}
