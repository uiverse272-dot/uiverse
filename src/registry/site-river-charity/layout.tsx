import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function EbbLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-ebb" data-site lang="en">
      <header>
        <SiteLink className="ebb-logo" to="home">
          Friends of the Ebb
        </SiteLink>
        <SiteLink to="days">Clean-up days</SiteLink>
        <SiteLink to="money">The money</SiteLink>
        <SiteLink to="why">Why this river</SiteLink>
        <SiteLink className="ebb-b" to="home">
          Give
        </SiteLink>
      </header>
      <main>{children}</main>
      <footer>
        <div className="ebb-w">
          <span>Friends of the Ebb, The Boathouse, Mill Lane</span>
          <span>A demo charity. No money changes hands.</span>
        </div>
      </footer>
    </div>
  );
}
