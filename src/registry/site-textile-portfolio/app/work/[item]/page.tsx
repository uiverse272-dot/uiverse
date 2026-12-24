import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { works } from "@/registry/site-textile-portfolio/data";
import { Work } from "@/registry/site-textile-portfolio/work";

type Props = { params: Promise<{ item: string }> };
const find = async ({ params }: Props) => {
  const { item } = await params;
  return works.find((x) => x.id === item);
};

export const generateStaticParams = () => works.map((x) => ({ item: x.id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.name };
}

export default async function Page(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  return <Work item={found.id} />;
}
