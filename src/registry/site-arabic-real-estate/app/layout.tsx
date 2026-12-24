import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { ShurfaLayout } from "@/registry/site-arabic-real-estate/layout";

export const metadata: Metadata = {
  title: { default: "شُرفة", template: "%s | شُرفة" },
  description: "شقق على البحر وقريبة منه في الإسكندرية، بمخططها وسعرها قبل أن تتصل.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/arabic-real-estate" home="home">
      <ShurfaLayout>{children}</ShurfaLayout>
    </Routes>
  );
}
