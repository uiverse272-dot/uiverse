import type { Metadata } from "next";
import { Help } from "@/registry/site-law-firm/help";

export const metadata: Metadata = { title: "What we do" };

export default function Page() {
  return <Help />;
}
