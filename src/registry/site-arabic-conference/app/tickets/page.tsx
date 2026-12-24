import type { Metadata } from "next";
import { Tickets } from "@/registry/site-arabic-conference/tickets";

export const metadata: Metadata = { title: "التذاكر" };

export default function Page() {
  return <Tickets />;
}
