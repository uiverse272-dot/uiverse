import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function PalmiraLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-mid" data-site lang="en">
      <header>
        <nav aria-label="Hotel">
          <SiteLink to="rooms">Rooms</SiteLink>
          <SiteLink to="day">Pool and bar</SiteLink>
        </nav>
        <SiteLink className="mid-logo" to="home">
          Palmira
        </SiteLink>
        <nav aria-label="Booking">
          <SiteLink className="mid-b" to="stay">
            Book a room
          </SiteLink>
        </nav>
      </header>
      <main>{children}</main>
      <footer>
        <div className="mid-w">
          <span>Hotel Palmira, Lungomare 40</span>
          <span>Ring the desk, 0800 555 0161</span>
        </div>
      </footer>
    </div>
  );
}
