import type { Metadata } from "next";
import { Stay } from "@/registry/site-hotel/stay";

export const metadata: Metadata = { title: "Book a room" };

export default function Page() {
  return <Stay />;
}
