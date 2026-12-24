"use client";

/**
 * Law firm website. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /law-firm. You don't need this file.
 *   Any other React app: <LawFirmSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page law firm website that shows a contract being rewritten in plain words, says where you stand and works
 * out when a letter needs an answer. The words, prices, people and time limits are samples, not legal advice: a
 * solicitor has to write yours. The message form sends nothing until you connect it (contact.tsx).
 */
import { HashSite } from "../_site/router";
import { Contact } from "./contact";
import { Fees } from "./fees";
import { Help } from "./help";
import { Home } from "./home";
import { LawLayout } from "./layout";
import { People } from "./people";

const pages = {
  home: { title: "", page: Home },
  help: { title: "What we do", page: Help },
  fees: { title: "Fees", page: Fees },
  people: { title: "People", page: People },
  contact: { title: "Talk to us", page: Contact },
};

export default function LawFirmSite() {
  return <HashSite name="Marlowe Osei" pages={pages} layout={LawLayout} />;
}
