import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { SimatLayout } from "@/registry/site-arabic-restaurant/layout";

export const metadata: Metadata = {
  title: { default: "سِماط", template: "%s | سِماط" },
  description: "مطبخ بيت حلبي في وسط عمّان. نطبخ كل يوم ما يكفي أهل البيت وضيوفهم.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/arabic-restaurant" home="home">
      <SimatLayout>{children}</SimatLayout>
    </Routes>
  );
}
