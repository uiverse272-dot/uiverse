"use client";

/**
 * Arabic property website. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /arabic-real-estate. You don't need this file.
 *   Any other React app: <ArabicRealEstateSite /> is the whole site, with the page kept after the # in the address.
 *
 * A property developer's website in Arabic, written right to left, where the floor plan is the picture. Plans are
 * drawn from a short list of rooms and doors (plans.ts), so a new flat needs no drawing. There are flats to filter, a
 * page for each with an instalment calculator, a walking map and a visit form. The words, flats and prices are
 * samples: put in your own. The visit form sends nothing until you connect it (visit.tsx).
 */
import { HashSite } from "../_site/router";
import { Area } from "./area";
import { flats } from "./data";
import { FlatPage } from "./flat";
import { Flats } from "./flats";
import { Home } from "./home";
import { ShurfaLayout } from "./layout";
import { Visit } from "./visit";

const pages = {
  home: { title: "", page: Home },
  flats: { title: "الشقق", page: Flats },
  flat: { title: (item?: string) => flats.find((x) => x.id === item)?.name ?? "", page: FlatPage },
  area: { title: "الحي", page: Area },
  visit: { title: "احجز زيارة", page: Visit },
};

export default function ArabicRealEstateSite() {
  return <HashSite name="شُرفة" pages={pages} layout={ShurfaLayout} />;
}
