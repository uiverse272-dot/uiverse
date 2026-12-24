import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { flats } from "@/registry/site-arabic-real-estate/data";
import { FlatPage } from "@/registry/site-arabic-real-estate/flat";

type Props = { params: Promise<{ item: string }> };
const find = async ({ params }: Props) => {
  const { item } = await params;
  return flats.find((x) => x.id === item);
};

export const generateStaticParams = () => flats.map((x) => ({ item: x.id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.name };
}

export default async function Page(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  return <FlatPage item={found.id} />;
}
