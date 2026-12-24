import type { Metadata } from "next";
import { Money } from "@/registry/site-river-charity/money";

export const metadata: Metadata = { title: "The money" };

export default function Page() {
  return <Money />;
}
