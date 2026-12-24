"use client";

/**
 * Accountancy firm website. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /accountants. You don't need this file.
 *   Any other React app: <AccountantsSite /> is the whole site, with the page kept after the # in the address.
 *
 * A five-page website that looks like a ledger. The fee adds itself up from the jobs you tick, and the tax year
 * filters by who you are. The words, people, prices and dates are samples: put in your own. The letter on the last
 * page sends nothing until you give it somewhere to send to (write.tsx).
 */
import { HashSite } from "../_site/router";
import { Fees } from "./fees";
import { Home } from "./home";
import { SumsLayout } from "./layout";
import { Us } from "./us";
import { Write } from "./write";
import { TaxYear } from "./year";

const pages = {
  home: { title: "", page: Home },
  fees: { title: "Fees", page: Fees },
  year: { title: "The tax year", page: TaxYear },
  us: { title: "Us", page: Us },
  write: { title: "Write to us", page: Write },
};

export default function AccountantsSite() {
  return <HashSite name="Plain Sums" pages={pages} layout={SumsLayout} />;
}
