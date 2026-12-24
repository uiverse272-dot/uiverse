"use client";

/**
 * Charity website, a river clean-up. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /river-charity. You don't need this file.
 *   Any other React app: <RiverCharitySite /> is the whole site, with the page kept after the # in the address.
 *
 * A four-page website where the donation slider cleans the river: the more you give, the more rubbish goes and the
 * more fish come back. The words, days and numbers are samples: put in your own. Giving and booking only change the
 * page, so connect them to your payment page and your sign-up list (home.tsx, days.tsx).
 */
import { HashSite } from "../_site/router";
import { Days } from "./days";
import { Home } from "./home";
import { EbbLayout } from "./layout";
import { Money } from "./money";
import { Why } from "./why";

const pages = {
  home: { title: "", page: Home },
  days: { title: "Clean-up days", page: Days },
  money: { title: "The money", page: Money },
  why: { title: "Why this river", page: Why },
};

export default function RiverCharitySite() {
  return <HashSite name="Friends of the Ebb" pages={pages} layout={EbbLayout} />;
}
