import type { Metadata } from "next";
import { Day } from "@/registry/site-hotel/day";

export const metadata: Metadata = { title: "Pool and bar" };

export default function Page() {
  return <Day />;
}
