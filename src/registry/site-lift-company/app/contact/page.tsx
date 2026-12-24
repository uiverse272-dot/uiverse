import type { Metadata } from "next";
import { Contact } from "@/registry/site-lift-company/contact";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return <Contact />;
}
