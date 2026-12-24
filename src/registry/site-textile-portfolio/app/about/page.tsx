import type { Metadata } from "next";
import { About } from "@/registry/site-textile-portfolio/about";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <About />;
}
