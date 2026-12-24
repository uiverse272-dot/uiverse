import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { ClothLayout } from "@/registry/site-textile-portfolio/layout";

export const metadata: Metadata = {
  title: { default: "Ines Bakker", template: "%s | Ines Bakker" },
  description: "Cloth for coats, curtains, ferries and one very patient circus.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/textile-portfolio" home="home">
      <ClothLayout>{children}</ClothLayout>
    </Routes>
  );
}
