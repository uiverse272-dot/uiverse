"use client";

/**
 * Arabic conference website. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /arabic-conference. You don't need this file.
 *   Any other React app: <ArabicConferenceSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page conference website in Arabic, written right to left, built on one idea: three days for three letters
 * that differ only by their dots. Pick a day and the dots move while the whole site changes colour. Visitors build a
 * schedule, are warned when two talks clash, and watch their ticket being printed. The words, talks, people and prices
 * are samples: put in your own. Booking sends nothing until you connect it (tickets.tsx).
 */
import { HashSite } from "../_site/router";
import { Home } from "./home";
import { HirafLayout } from "./layout";
import { Place } from "./place";
import { Program } from "./program";
import { Speakers } from "./speakers";
import { Tickets } from "./tickets";

const pages = {
  home: { title: "", page: Home },
  program: { title: "البرنامج", page: Program },
  speakers: { title: "المتحدثون", page: Speakers },
  place: { title: "المكان", page: Place },
  tickets: { title: "التذاكر", page: Tickets },
};

export default function ArabicConferenceSite() {
  return <HashSite name="ملتقى الحرف" pages={pages} layout={HirafLayout} />;
}
