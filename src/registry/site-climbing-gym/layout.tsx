import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function ClimbLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-climb" data-site lang="en">
      <header>
        <div className="climb-w">
          <SiteLink className="climb-logo" to="home">
            Overhang
          </SiteLink>
          <nav aria-label="Main">
            <SiteLink to="routes">Routes</SiteLink>
            <SiteLink to="classes">Classes</SiteLink>
            <SiteLink to="prices">Prices</SiteLink>
            <SiteLink to="first">First time</SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="climb-w">
          <span>Overhang, Unit 4, the old bottle works</span>
          <span>Wash your hands before the chips, not after</span>
        </div>
      </footer>
    </div>
  );
}
