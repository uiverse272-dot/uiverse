import type { Metadata } from "next";
import { FirstTime } from "@/registry/site-climbing-gym/first";

export const metadata: Metadata = { title: "First time" };

export default function Page() {
  return <FirstTime />;
}
