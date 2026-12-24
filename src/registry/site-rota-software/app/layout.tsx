import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { RotaLayout } from "@/registry/site-rota-software/layout";

export const metadata: Metadata = {
  title: { default: "Rotaful", template: "%s | Rotaful" },
  description: "Rota software for cafés, shops and small teams. Finish the week in one tap.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/rota-software" home="home">
      <RotaLayout>{children}</RotaLayout>
    </Routes>
  );
}
