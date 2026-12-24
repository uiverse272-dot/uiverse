"use client";

/**
 * Portfolio, a textile designer. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /textile-portfolio. You don't need this file.
 *   Any other React app: <TextilePortfolioSite /> is the whole site, with the page kept after the # in the address.
 *
 * A portfolio for someone who draws patterns: every cloth on the site is one small drawing, repeated. The words,
 * clients and cloths are samples: put in your own drawings in data.ts.
 */
import { HashSite } from "../_site/router";
import { About } from "./about";
import { Contact } from "./contact";
import { works } from "./data";
import { Home } from "./home";
import { ClothLayout } from "./layout";
import { Work } from "./work";

const pages = {
  home: { title: "", page: Home },
  work: { title: (item?: string) => works.find((x) => x.id === item)?.name ?? "", page: Work },
  about: { title: "About", page: About },
  contact: { title: "Contact", page: Contact },
};

export default function TextilePortfolioSite() {
  return <HashSite name="Ines Bakker" pages={pages} layout={ClothLayout} />;
}
