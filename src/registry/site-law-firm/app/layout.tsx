import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { LawLayout } from "@/registry/site-law-firm/layout";

export const metadata: Metadata = {
  title: { default: "Marlowe Osei", template: "%s | Marlowe Osei" },
  description: "Solicitors who write so you can read it. One price, agreed before we start.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/law-firm" home="home">
      <LawLayout>{children}</LawLayout>
    </Routes>
  );
}
