import type { Metadata } from "next";
import { Speakers } from "@/registry/site-arabic-conference/speakers";

export const metadata: Metadata = { title: "المتحدثون" };

export default function Page() {
  return <Speakers />;
}
