import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { rooms } from "@/registry/site-hotel/data";
import { Rooms } from "@/registry/site-hotel/rooms";

type Props = { params: Promise<{ item: string }> };
const find = async ({ params }: Props) => {
  const { item } = await params;
  return rooms.find((x) => x.id === item);
};

export const generateStaticParams = () => rooms.map((x) => ({ item: x.id }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.name };
}

export default async function Page(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  return <Rooms item={found.id} />;
}
