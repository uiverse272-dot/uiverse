import type { Metadata } from "next";
import { Team } from "@/registry/site-dental-clinic/team";

export const metadata: Metadata = { title: "Team" };

export default function Page() {
  return <Team />;
}
