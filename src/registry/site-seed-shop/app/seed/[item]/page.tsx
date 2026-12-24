import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seeds } from "@/registry/site-seed-shop/data";
import { SeedPage } from "@/registry/site-seed-shop/seed";

type Props = { params: Promise<{ item: string }> };
const find = async ({ params }: Props) => {
  const { item } = await params;
  return seeds.find((x) => x.id === item);
};

export const generateStaticParams = () => seeds.map((x) => ({ item: x.id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.name };
}

export default async function Page(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  return <SeedPage item={found.id} />;
}
