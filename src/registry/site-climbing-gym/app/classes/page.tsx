import type { Metadata } from "next";
import { Classes } from "@/registry/site-climbing-gym/classes";

export const metadata: Metadata = { title: "Classes" };

export default function Page() {
  return <Classes />;
}
