import type { Metadata } from "next";
import { Prices } from "@/registry/site-climbing-gym/prices";

export const metadata: Metadata = { title: "Prices" };

export default function Page() {
  return <Prices />;
}
