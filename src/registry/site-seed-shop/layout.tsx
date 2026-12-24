"use client";

import type { ReactNode } from "react";
import { SiteLink } from "../_site/router";
import { useBasket } from "./basket-store";
import "./site.css";

export function SeedLayout({ children }: { children: ReactNode }) {
  const { count } = useBasket();
  return (
    <div className="uv-seed" data-site lang="en">
      <header className="seed-top">
        <SiteLink className="seed-logo" to="home">
          Thistle & Drum
        </SiteLink>
        <SiteLink to="shop">Seeds</SiteLink>
        <SiteLink to="story">Our story</SiteLink>
        {/* a new key plays the little jump again */}
        <SiteLink key={count} className={count ? "seed-bag seed-pop" : "seed-bag"} to="basket">
          Basket, <span>{count}</span>
        </SiteLink>
      </header>
      <main>{children}</main>
      <footer>
        <div className="seed-w">
          <span>Thistle & Drum, Barn 3, Lower Fen</span>
          <span>Orders go out on Mondays</span>
        </div>
      </footer>
    </div>
  );
}
