import type { Metadata } from "next";
import { Story } from "@/registry/site-seed-shop/story";

export const metadata: Metadata = { title: "Our story" };

export default function Page() {
  return <Story />;
}
