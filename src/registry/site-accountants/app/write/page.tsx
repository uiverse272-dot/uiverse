import type { Metadata } from "next";
import { Write } from "@/registry/site-accountants/write";

export const metadata: Metadata = { title: "Write to us" };

export default function Page() {
  return <Write />;
}
