import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { SchoolLayout } from "@/registry/site-primary-school/layout";

export const metadata: Metadata = {
  title: { default: "Tallow Lane School", template: "%s | Tallow Lane School" },
  description: "A small primary school for ages four to eleven. Boots welcome.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/primary-school" home="home">
      <SchoolLayout>{children}</SchoolLayout>
    </Routes>
  );
}
