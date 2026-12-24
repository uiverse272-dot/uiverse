import type { Metadata } from "next";
import { Visit } from "@/registry/site-primary-school/visit";

export const metadata: Metadata = { title: "Visit" };

export default function Page() {
  return <Visit />;
}
