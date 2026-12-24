import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { PalmiraLayout } from "@/registry/site-hotel/layout";

export const metadata: Metadata = {
  title: { default: "Hotel Palmira", template: "%s | Hotel Palmira" },
  description: "Twenty-two rooms by the sea, open since 1961.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/hotel" home="home">
      <PalmiraLayout>{children}</PalmiraLayout>
    </Routes>
  );
}
