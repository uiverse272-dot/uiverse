import type { Metadata } from "next";
import { Projects } from "@/registry/site-lift-company/projects";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <Projects />;
}
