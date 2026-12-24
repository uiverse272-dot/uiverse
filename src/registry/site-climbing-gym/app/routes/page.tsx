import type { Metadata } from "next";
import { Routes } from "@/registry/site-climbing-gym/routes";

export const metadata: Metadata = { title: "Routes" };

export default function Page() {
  return <Routes />;
}
