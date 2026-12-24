import type { Metadata } from "next";
import { Pricing } from "@/registry/site-rota-software/pricing";

export const metadata: Metadata = { title: "Pricing" };

export default function Page() {
  return <Pricing />;
}
