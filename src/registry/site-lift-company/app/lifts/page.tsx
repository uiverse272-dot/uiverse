import type { Metadata } from "next";
import { Lifts } from "@/registry/site-lift-company/lifts";

export const metadata: Metadata = { title: "Lifts" };

export default function Page() {
  return <Lifts />;
}
