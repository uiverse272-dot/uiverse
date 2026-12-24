import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { SeedLayout } from "@/registry/site-seed-shop/layout";

export const metadata: Metadata = {
  title: { default: "Thistle & Drum", template: "%s | Thistle & Drum" },
  description: "Seeds for balconies, back steps and actual gardens. Saved by hand, posted on Mondays.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/seed-shop" home="home">
      <SeedLayout>{children}</SeedLayout>
    </Routes>
  );
}
