import type { Metadata } from "next";
import { Area } from "@/registry/site-arabic-real-estate/area";

export const metadata: Metadata = { title: "الحي" };

export default function Page() {
  return <Area />;
}
