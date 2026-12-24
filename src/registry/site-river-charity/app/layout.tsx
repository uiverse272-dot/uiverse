import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { EbbLayout } from "@/registry/site-river-charity/layout";

export const metadata: Metadata = {
  title: { default: "Friends of the Ebb", template: "%s | Friends of the Ebb" },
  description: "340 people in rubber trousers, lifting rubbish out of eleven miles of river since 2014.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/river-charity" home="home">
      <EbbLayout>{children}</EbbLayout>
    </Routes>
  );
}
