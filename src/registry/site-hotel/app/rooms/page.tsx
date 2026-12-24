import type { Metadata } from "next";
import { Rooms } from "@/registry/site-hotel/rooms";

export const metadata: Metadata = { title: "Rooms" };

export default function Page() {
  return <Rooms />;
}
