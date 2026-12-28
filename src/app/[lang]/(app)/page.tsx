import type { Metadata } from "next";
import type { Dict } from "@/i18n/dict";
import { fill, plural } from "@/i18n/format";
import { alternates, getI18n } from "@/i18n/server";
import { ORIGINALS } from "@/lib/craft";
import { ITEMS, type Item } from "@/lib/data";
import { applyFilters, mixFeed, sortItems, type Filters } from "@/lib/query";
import { Card } from "@/components/feed/Card";
import { Feed } from "@/components/feed/Feed";
import { ssrColumns } from "@/components/feed/ssrColumns";
import { Featured } from "@/components/feed/Featured";
import { ChipRail } from "@/components/feed/FilterBar";
import { SectionHead } from "@/components/feed/Section";

const CHIPS: { key: keyof Dict["home"]["chips"]; value?: string; filters: Filters }[] = [
  { key: "forYou", filters: {} },
  { key: "new", value: "new", filters: { sort: "new" } },
  { key: "web", value: "web", filters: { platform: "web", kind: "screen" } },
  { key: "mobile", value: "mobile", filters: { device: "mobile" } },
  { key: "components", value: "components", filters: { kind: "component" } },
  { key: "wireframes", value: "wireframes", filters: { category: "wireframes" } },
  { key: "rtl", value: "rtl", filters: { dir: "rtl" } },
  { key: "dashboard", value: "dashboard", filters: { category: "dashboard" } },
  { key: "saas", value: "saas", filters: { industry: "saas" } },
  { key: "fintech", value: "fintech", filters: { industry: "fintech" } },
  { key: "ecommerce", value: "ecommerce", filters: { category: "ecommerce" } },
  { key: "portfolio", value: "portfolio", filters: { category: "portfolio" } },
  { key: "dark", value: "dark", filters: { style: "dark" } },
  { key: "minimal", value: "minimal", filters: { style: "minimal" } },
  { key: "threeD", value: "3d", filters: { threed: "true" } },
];

/* a row holds six cards, and more on the widest screens rather than bigger ones */
const ROW = 10;

function Row({ items, eager = 0 }: { items: Item[]; eager?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 xl:grid-cols-6 min-[137.5rem]:grid-cols-8 min-[181.25rem]:grid-cols-10">
      {items.map((i, n) => (
        <div key={i.slug} className={n < 6 ? undefined : n < 8 ? "hidden min-[137.5rem]:block" : "hidden min-[181.25rem]:block"}>
          <Card item={i} crop={3 / 4} eager={n < eager} />
        </div>
      ))}
    </div>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getI18n();
  return { alternates: alternates(lang, "/") };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const ssrCols = await ssrColumns();
  const { lang, t } = await getI18n();
  const chip = typeof sp.chip === "string" ? sp.chip : undefined;
  const active = CHIPS.find((c) => c.value === chip) ?? CHIPS[0];
  const filtered = applyFilters(ITEMS, active.filters);
  const items = active.value === "components" ? filtered : mixFeed(filtered);

  const top = sortItems(ITEMS.filter((i) => i.kind === "screen"));
  /* a row's cards are portrait: only what has a still (or a phone's screen) of that shape */
  const featured = top.filter((i) => !i.live || i.live.tall || i.live.w < i.live.h).slice(0, ROW);
  const pick = top.find((i) => i.device === "desktop") ?? top[0];
  const browsing = !active.value;
  /* our own web pages, after the ones Featured shows; a dashboard drawn that tall is mostly empty */
  const made = top.filter((i) => i.live?.tall && i.category !== "dashboard" && !featured.includes(i)).slice(0, ROW);

  return (
    <>
      <div className="min-w-0 px-4 pb-6 pt-6 md:px-6">
        <h1 className="sr-only">{t.home.h1}</h1>

        <section>
          <SectionHead title={t.home.categories} />
          <ChipRail chips={CHIPS.map((c) => ({ label: t.home.chips[c.key], value: c.value }))} />
        </section>

        {browsing && made.length ? (
          <section className="mt-9">
            <SectionHead title={t.home.made} href={`/source/${ORIGINALS.slug}`} more={t.common.more} />
            {/* the first row is the first thing on screen: its images load first (more than two compete on a slow connection) */}
            <Row items={made} eager={2} />
          </section>
        ) : null}

        {browsing ? (
          <section className="mt-9">
            <SectionHead title={t.home.featured} href="/web" more={t.common.more} />
            <Row items={featured} />
          </section>
        ) : null}

        <section className="mt-9">
          <SectionHead
            title={
              browsing
                ? t.home.recommended
                : fill(t.home.filtered, { label: t.home.chips[active.key], results: plural(t.common.results, items.length, lang) })
            }
            href={browsing ? "/explore" : "/"}
            more={browsing ? t.common.more : t.common.clearLower}
          />
          <Feed items={items} ssrCols={ssrCols} />
        </section>
      </div>

      <Featured item={pick} />
    </>
  );
}
