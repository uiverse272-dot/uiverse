import type { Metadata } from "next";
import { Flats } from "@/registry/site-arabic-real-estate/flats";

export const metadata: Metadata = { title: "الشقق" };

export default function Page() {
  return <Flats />;
}
