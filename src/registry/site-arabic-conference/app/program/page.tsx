import type { Metadata } from "next";
import { Program } from "@/registry/site-arabic-conference/program";

export const metadata: Metadata = { title: "البرنامج" };

export default function Page() {
  return <Program />;
}
