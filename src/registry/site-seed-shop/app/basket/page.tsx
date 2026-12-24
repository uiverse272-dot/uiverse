import type { Metadata } from "next";
import { BasketPage } from "@/registry/site-seed-shop/basket";

export const metadata: Metadata = { title: "Your basket" };

export default function Page() {
  return <BasketPage />;
}
