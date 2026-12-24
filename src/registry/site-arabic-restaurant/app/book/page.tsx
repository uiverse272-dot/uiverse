import type { Metadata } from "next";
import { Book } from "@/registry/site-arabic-restaurant/book";

export const metadata: Metadata = { title: "احجز طاولة" };

export default function Page() {
  return <Book />;
}
