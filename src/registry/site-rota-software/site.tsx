"use client";

/**
 * Software website, a rota app. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /rota-software. You don't need this file.
 *   Any other React app: <RotaSoftwareSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page software website with the working product on the front page: a café's week you can edit, that spots
 * clashes, adds up wages and finishes itself. The swap, the clock and the payday file on the second page work too. The
 * words, prices, names and news are samples: put in your own. The contact form sends nothing until you connect it
 * (help.tsx).
 */
import { HashSite } from "../_site/router";
import { Help } from "./help";
import { Home } from "./home";
import { How } from "./how";
import { RotaLayout } from "./layout";
import { News } from "./news";
import { Pricing } from "./pricing";

const pages = {
  home: { title: "", page: Home },
  how: { title: "How it works", page: How },
  pricing: { title: "Pricing", page: Pricing },
  new: { title: "What's new", page: News },
  help: { title: "Help", page: Help },
};

export default function RotaSoftwareSite() {
  return <HashSite name="Rotaful" pages={pages} layout={RotaLayout} />;
}
