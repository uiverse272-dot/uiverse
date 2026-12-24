import type { Metadata } from "next";
import { How } from "@/registry/site-rota-software/how";

export const metadata: Metadata = { title: "How it works" };

export default function Page() {
  return <How />;
}
