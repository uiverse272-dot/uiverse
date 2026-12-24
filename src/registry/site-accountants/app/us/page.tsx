import type { Metadata } from "next";
import { Us } from "@/registry/site-accountants/us";

export const metadata: Metadata = { title: "Us" };

export default function Page() {
  return <Us />;
}
