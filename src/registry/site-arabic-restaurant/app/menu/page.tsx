import type { Metadata } from "next";
import { Menu } from "@/registry/site-arabic-restaurant/menu";

export const metadata: Metadata = { title: "القائمة" };

export default function Page() {
  return <Menu />;
}
