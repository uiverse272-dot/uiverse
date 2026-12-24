import type { Metadata } from "next";
import { Shop } from "@/registry/site-seed-shop/shop";

export const metadata: Metadata = { title: "Seeds" };

export default function Page() {
  return <Shop />;
}
