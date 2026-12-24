import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { ToothLayout } from "@/registry/site-dental-clinic/layout";

export const metadata: Metadata = {
  title: { default: "Soft Molar", template: "%s | Soft Molar" },
  description: "A dentist who says what they're about to do, what it costs, and stops when you lift your hand.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/dental-clinic" home="home">
      <ToothLayout>{children}</ToothLayout>
    </Routes>
  );
}
