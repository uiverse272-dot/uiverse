import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function SumsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-sums" data-site lang="en">
      <header>
        <SiteLink to="home">Plain Sums</SiteLink>
        <SiteLink to="fees">Fees</SiteLink>
        <SiteLink to="year">The tax year</SiteLink>
        <SiteLink to="us">Us</SiteLink>
        <SiteLink to="write">Write to us</SiteLink>
      </header>
      <main>{children}</main>
      <footer>
        <span>Plain Sums, above the bike shop, 8 Tanner Row</span>
        <span>Mondays to Thursdays</span>
      </footer>
    </div>
  );
}
