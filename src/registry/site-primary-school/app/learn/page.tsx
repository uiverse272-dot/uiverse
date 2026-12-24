import type { Metadata } from "next";
import { Learning } from "@/registry/site-primary-school/learn";

export const metadata: Metadata = { title: "Learning" };

export default function Page() {
  return <Learning />;
}
