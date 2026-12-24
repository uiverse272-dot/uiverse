import type { Metadata } from "next";
import { News } from "@/registry/site-rota-software/news";

export const metadata: Metadata = { title: "What's new" };

export default function Page() {
  return <News />;
}
