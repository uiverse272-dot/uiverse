"use client";

/**
 * Clinic website, a dentist. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /dental-clinic. You don't need this file.
 *   Any other React app: <DentalClinicSite /> is the whole site, with the page kept after the # in the address.
 *
 * A four-page clinic website. Tap a sore spot in the mouth and it says what it usually is, then the booking form
 * starts with the right visit. The words, people and prices are samples: put in your own, and have a dentist read the
 * advice. Booking sends nothing until you connect it (visit.tsx).
 */
import { HashSite } from "../_site/router";
import { Prices } from "./care";
import { Home } from "./home";
import { ToothLayout } from "./layout";
import { Team } from "./team";
import { Visit } from "./visit";

const pages = {
  home: { title: "", page: Home },
  care: { title: "Prices", page: Prices },
  team: { title: "Team", page: Team },
  visit: { title: "Book a visit", page: Visit },
};

export default function DentalClinicSite() {
  return <HashSite name="Soft Molar" pages={pages} layout={ToothLayout} />;
}
