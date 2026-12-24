import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Routes } from "@/registry/_site/next-routes";
import { HirafLayout } from "@/registry/site-arabic-conference/layout";

export const metadata: Metadata = {
  title: { default: "ملتقى الحرف", template: "%s | ملتقى الحرف" },
  description: "ثلاثة أيام في صفاقس لمن يرسمون الحرف العربي ويطبعونه ويبرمجونه.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <Routes base="/arabic-conference" home="home">
      <HirafLayout>{children}</HirafLayout>
    </Routes>
  );
}
