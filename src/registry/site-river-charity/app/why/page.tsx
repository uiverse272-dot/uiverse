import type { Metadata } from "next";
import { Why } from "@/registry/site-river-charity/why";

export const metadata: Metadata = { title: "Why this river" };

export default function Page() {
  return <Why />;
}
