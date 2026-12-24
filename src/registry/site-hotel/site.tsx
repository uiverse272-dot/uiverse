"use client";

/**
 * Hotel website, a mid-century stay. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /hotel. You don't need this file.
 *   Any other React app: <HotelSite /> is the whole site, with the page kept after the # in the address.
 *
 * A four-page hotel website. Pick a lit window on the front to see that room, then choose your nights on the calendar
 * and the bill adds itself up. The words, rooms and prices are samples: put in your own. The calendar doesn't know
 * which nights are taken, and booking sends nothing until you connect it (stay.tsx).
 */
import { HashSite } from "../_site/router";
import { Day } from "./day";
import { Home } from "./home";
import { PalmiraLayout } from "./layout";
import { Rooms } from "./rooms";
import { Stay } from "./stay";

const pages = {
  home: { title: "", page: Home },
  rooms: { title: "Rooms", page: Rooms },
  day: { title: "Pool and bar", page: Day },
  stay: { title: "Book a room", page: Stay },
};

export default function HotelSite() {
  return <HashSite name="Hotel Palmira" pages={pages} layout={PalmiraLayout} />;
}
