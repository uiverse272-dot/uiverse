import type { Metadata } from "next";
import { Days } from "@/registry/site-river-charity/days";

export const metadata: Metadata = { title: "Clean-up days" };

export default function Page() {
  return <Days />;
}
