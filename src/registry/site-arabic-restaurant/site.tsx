"use client";

/**
 * Arabic restaurant website. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /arabic-restaurant. You don't need this file.
 *   Any other React app: <ArabicRestaurantSite /> is the whole site, with the page kept after the # in the address.
 *
 * A four-page restaurant website in Arabic, written right to left. A drawn table to look around, a menu that filters
 * and adds up an order, and a booking page with the next seven days and their free hours. The words, dishes, prices
 * and free hours are samples: put in your own. Booking sends nothing until you connect it (book.tsx).
 */
import { HashSite } from "../_site/router";
import { Book } from "./book";
import { Home } from "./home";
import { SimatLayout } from "./layout";
import { Menu } from "./menu";
import { Story } from "./story";

const pages = {
  home: { title: "", page: Home },
  menu: { title: "القائمة", page: Menu },
  book: { title: "احجز طاولة", page: Book },
  story: { title: "حكايتنا", page: Story },
};

export default function ArabicRestaurantSite() {
  return <HashSite name="سِماط" pages={pages} layout={SimatLayout} />;
}
