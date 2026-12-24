import type { Metadata } from "next";
import { People } from "@/registry/site-law-firm/people";

export const metadata: Metadata = { title: "People" };

export default function Page() {
  return <People />;
}
