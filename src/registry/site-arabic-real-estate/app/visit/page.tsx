import type { Metadata } from "next";
import { Visit } from "@/registry/site-arabic-real-estate/visit";

export const metadata: Metadata = { title: "احجز زيارة" };

export default function Page() {
  return <Visit />;
}
