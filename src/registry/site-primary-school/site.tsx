"use client";

/**
 * School website, a primary. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /primary-school. You don't need this file.
 *   Any other React app: <PrimarySchoolSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page primary school website built from fourteen toy blocks. Pick a child's age and the blocks rebuild
 * themselves, and every page talks about that year. It works out the next school date, and which class a child would
 * join from their birthday. The words, dates, lunches and teachers are samples: put in your own. The visit form sends
 * nothing until you connect it (visit.tsx).
 */
import { HashSite } from "../_site/router";
import { Dates } from "./dates";
import { Day } from "./day";
import { Home } from "./home";
import { SchoolLayout } from "./layout";
import { Learning } from "./learn";
import { Visit } from "./visit";

const pages = {
  home: { title: "", page: Home },
  day: { title: "A day", page: Day },
  learn: { title: "Learning", page: Learning },
  dates: { title: "Dates and lunch", page: Dates },
  visit: { title: "Visit", page: Visit },
};

export default function PrimarySchoolSite() {
  return <HashSite name="Tallow Lane School" pages={pages} layout={SchoolLayout} />;
}
