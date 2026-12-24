import type { Metadata } from "next";
import { Contact } from "@/registry/site-law-firm/contact";

export const metadata: Metadata = { title: "Talk to us" };

export default function Page() {
  return <Contact />;
}
