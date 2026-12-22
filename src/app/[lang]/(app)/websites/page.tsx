import type { Metadata } from "next";
import { ITEMS } from "@/lib/data";
import { sortItems } from "@/lib/query";
import { Feed } from "@/components/feed/Feed";
import { PageHeader, Shell } from "@/components/feed/Section";
import { alternates, getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return { title: t.sites.title, description: t.sites.sub, alternates: alternates(lang, "/websites") };
}

/** Uiverse Originals that are whole websites, every page built (`complete` in craft.json). */
export default async function WebsitesPage() {
  const { t } = await getI18n();
  return (
    <Shell>
      <PageHeader title={t.sites.title} sub={t.sites.sub} />
      <div className="pt-6">
        <Feed items={sortItems(ITEMS.filter((i) => i.live?.complete))} />
      </div>
    </Shell>
  );
}
