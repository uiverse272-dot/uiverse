import type { Metadata } from "next";
import { Day } from "@/registry/site-primary-school/day";

export const metadata: Metadata = { title: "A day" };

export default function Page() {
  return <Day />;
}
