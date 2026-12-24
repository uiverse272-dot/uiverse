import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function RotaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-rota" data-site lang="en">
      <header>
        <div className="rota-w">
          <SiteLink className="rota-logo" to="home">
            <i aria-hidden="true" />
            Rotaful
          </SiteLink>
          <nav aria-label="Main">
            <SiteLink to="how">How it works</SiteLink>
            <SiteLink to="pricing">Pricing</SiteLink>
            <SiteLink to="new">What&apos;s new</SiteLink>
            <SiteLink to="help">Help</SiteLink>
            <SiteLink className="rota-btn" to="pricing">
              Try it free
            </SiteLink>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <div className="rota-w">
          <span>Rotaful, made above a bakery</span>
          <span>Nothing here was written on the back of an order pad</span>
        </div>
      </footer>
    </div>
  );
}
