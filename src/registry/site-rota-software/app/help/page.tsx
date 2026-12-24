import type { Metadata } from "next";
import { Help } from "@/registry/site-rota-software/help";

export const metadata: Metadata = { title: "Help" };

export default function Page() {
  return <Help />;
}
