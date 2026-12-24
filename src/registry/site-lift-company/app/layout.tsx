import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { LiftLayout } from "@/registry/site-lift-company/layout";

export const metadata: Metadata = {
  title: { default: "Ostberg Lifts", template: "%s | Ostberg Lifts" },
  description: "Ostberg builds, fits and looks after lifts for buildings of three floors to sixty.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/lift-company" home="lobby">
      <LiftLayout>{children}</LiftLayout>
    </Routes>
  );
}
