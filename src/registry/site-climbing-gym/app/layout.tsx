import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { ClimbLayout } from "@/registry/site-climbing-gym/layout";

export const metadata: Metadata = {
  title: { default: "Overhang", template: "%s | Overhang" },
  description: "A climbing gym in the old bottle works. Pick a colour and go up.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/climbing-gym" home="home">
      <ClimbLayout>{children}</ClimbLayout>
    </Routes>
  );
}
