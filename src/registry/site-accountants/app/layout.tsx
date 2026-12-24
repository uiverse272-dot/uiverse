import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { SumsLayout } from "@/registry/site-accountants/layout";

export const metadata: Metadata = {
  title: { default: "Plain Sums", template: "%s | Plain Sums" },
  description: "Accountants for people who make things. No jargon, no surprise bills.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/accountants" home="home">
      <SumsLayout>{children}</SumsLayout>
    </Routes>
  );
}
