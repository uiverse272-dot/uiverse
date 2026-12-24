import type { Metadata } from "next";
import { Prices } from "@/registry/site-dental-clinic/care";

export const metadata: Metadata = { title: "Prices" };

export default function Page() {
  return <Prices />;
}
