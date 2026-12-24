import type { Metadata } from "next";
import { Story } from "@/registry/site-arabic-restaurant/story";

export const metadata: Metadata = { title: "حكايتنا" };

export default function Page() {
  return <Story />;
}
