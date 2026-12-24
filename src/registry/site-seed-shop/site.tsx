"use client";

/**
 * Online shop, a seed company. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   Next.js: the pages are already there, starting at /seed-shop. You don't need this file.
 *   Any other React app: <SeedShopSite /> is the whole site, with the page kept after the # in the address.
 *
 * A shop with a page for every packet, a basket that remembers, and a month picker for what to sow. The words, seeds
 * and prices are samples: put your own in data.ts, where each packet's drawing is chosen too. Placing an order only
 * empties the basket, so connect it to your own checkout (basket.tsx).
 */
import { HashSite } from "../_site/router";
import { BasketPage } from "./basket";
import { seeds } from "./data";
import { Home } from "./home";
import { SeedLayout } from "./layout";
import { SeedPage } from "./seed";
import { Shop } from "./shop";
import { Story } from "./story";

const pages = {
  home: { title: "", page: Home },
  shop: { title: "Seeds", page: Shop },
  seed: { title: (item?: string) => seeds.find((x) => x.id === item)?.name ?? "", page: SeedPage },
  basket: { title: "Your basket", page: BasketPage },
  story: { title: "Our story", page: Story },
};

export default function SeedShopSite() {
  return <HashSite name="Thistle & Drum" pages={pages} layout={SeedLayout} />;
}
