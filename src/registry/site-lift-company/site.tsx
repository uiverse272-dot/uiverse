"use client";

/**
 * Company profile, a lift maker. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /lift-company. You don't need this file.
 *   Any other React app: <LiftCompanySite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page website you ride like a lift. The words, people and numbers are samples: put in your own. The contact
 * form checks its fields and says thank you, but sends nothing until you give it somewhere to send to (contact.tsx).
 */
import { HashSite } from "../_site/router";
import { Contact } from "./contact";
import { LiftLayout } from "./layout";
import { Lifts } from "./lifts";
import { Lobby } from "./lobby";
import { People } from "./people";
import { Projects } from "./projects";

const pages = {
  lobby: { title: "", page: Lobby },
  lifts: { title: "Lifts", page: Lifts },
  projects: { title: "Projects", page: Projects },
  people: { title: "People", page: People },
  contact: { title: "Contact", page: Contact },
};

export default function LiftCompanySite() {
  return <HashSite name="Ostberg Lifts" pages={pages} layout={LiftLayout} />;
}
