import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function LawLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-law" data-site lang="en">
      <header>
        <div className="law-w">
          <SiteLink className="law-logo" to="home">
            Marlowe Osei
          </SiteLink>
          <nav aria-label="Main">
            <SiteLink to="help">What we do</SiteLink>
            <SiteLink to="fees">Fees</SiteLink>
            <SiteLink to="people">People</SiteLink>
            <SiteLink to="contact">Talk to us</SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="law-w">
          <span>Marlowe Osei, 8 Tanner&apos;s Row, second floor, there is a lift</span>
          <span>Monday to Friday, 9 to 5:30</span>
        </div>
      </footer>
    </div>
  );
}
