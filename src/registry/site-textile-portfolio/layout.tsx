import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import "./site.css";

export function ClothLayout({ children }: { children: ReactNode }) {
  return (
    <div className="uv-cloth" data-site lang="en">
      <nav className="cloth-nav" aria-label="Main">
        <SiteLink to="home">Ines Bakker</SiteLink>
        <SiteLink to="about">About</SiteLink>
        <SiteLink to="contact">Contact</SiteLink>
      </nav>
      <main>{children}</main>
    </div>
  );
}
