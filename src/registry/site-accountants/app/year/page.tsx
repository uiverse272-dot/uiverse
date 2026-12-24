import type { Metadata } from "next";
import { TaxYear } from "@/registry/site-accountants/year";

export const metadata: Metadata = { title: "The tax year" };

export default function Page() {
  return <TaxYear />;
}
