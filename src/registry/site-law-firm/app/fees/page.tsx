import type { Metadata } from "next";
import { Fees } from "@/registry/site-law-firm/fees";

export const metadata: Metadata = { title: "Fees" };

export default function Page() {
  return <Fees />;
}
