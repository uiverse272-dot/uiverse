"use client";

/**
 * Gym website, a climbing wall. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /climbing-gym. You don't need this file.
 *   Any other React app: <ClimbingGymSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page gym website where a little climber goes up whichever route you pick. Visitors can filter this week's
 * routes, tick off climbs, book a class and find the cheapest ticket. The words, classes and prices are samples: put
 * in your own. Booking a class only changes the page until you connect it (classes.tsx).
 */
import { HashSite } from "../_site/router";
import { Classes } from "./classes";
import { FirstTime } from "./first";
import { Home } from "./home";
import { ClimbLayout } from "./layout";
import { Prices } from "./prices";
import { Routes } from "./routes";

const pages = {
  home: { title: "", page: Home },
  routes: { title: "Routes", page: Routes },
  classes: { title: "Classes", page: Classes },
  prices: { title: "Prices", page: Prices },
  first: { title: "First time", page: FirstTime },
};

export default function ClimbingGymSite() {
  return <HashSite name="Overhang" pages={pages} layout={ClimbLayout} />;
}
