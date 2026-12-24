import type { Metadata } from "next";
import { Place } from "@/registry/site-arabic-conference/place";

export const metadata: Metadata = { title: "المكان" };

export default function Page() {
  return <Place />;
}
