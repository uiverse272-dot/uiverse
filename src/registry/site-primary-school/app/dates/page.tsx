import type { Metadata } from "next";
import { Dates } from "@/registry/site-primary-school/dates";

export const metadata: Metadata = { title: "Dates and lunch" };

export default function Page() {
  return <Dates />;
}
