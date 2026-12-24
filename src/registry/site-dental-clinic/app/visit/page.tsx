import type { Metadata } from "next";
import { Visit } from "@/registry/site-dental-clinic/visit";

export const metadata: Metadata = { title: "Book a visit" };

export default function Page() {
  return <Visit />;
}
