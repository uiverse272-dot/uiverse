import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/client";
import type { Dict } from "@/i18n/dict";
import { plural } from "@/i18n/format";
import { alternates, getI18n } from "@/i18n/server";
import { ITEMS } from "@/lib/data";
import { applyFilters, type Filters } from "@/lib/query";
import { LIFESTYLE, LOOKS, name, SECTIONS, type Term } from "@/lib/taxonomy";
import { FeedPage } from "./FeedPage";
import type { FilterDef } from "./FilterBar";
import { TileRail } from "./TileRail";

/** The ways the library is gathered into collections. Each is a page of picture tiles over a filtered feed. */
const COLLECTIONS = {
  looks: { list: LOOKS, key: "look", param: "look", all: { look: "any" } },
  lifestyle: { list: LIFESTYLE, key: "life", param: "life", all: { life: "any" } },
  sections: { list: SECTIONS, key: "componentType", param: "component", all: { kind: "component", section: "true" } },
} satisfies Record<string, { list: readonly (Term & { about?: string; aboutAr?: string })[]; key: keyof Filters; param: string; all: Filters }>;
type Kind = keyof typeof COLLECTIONS;
const KINDS = Object.keys(COLLECTIONS) as Kind[];

const filterOf = (kind: Kind, slug?: string): Filters => {
  const c = COLLECTIONS[kind];
  return slug ? { ...c.all, [c.key]: slug } : c.all;
};

/* what each tile leads to, and the design on it: the first original in the Featured order */
const tilesOf = (kind: Kind) =>
  COLLECTIONS[kind].list.map((l) => {
    const items = applyFilters(ITEMS, filterOf(kind, l.slug));
    return { slug: l.slug, n: items.length, cover: items.find((i) => i.live)?.live?.poster };
  });

type Params = Promise<{ slug?: string[] }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** /looks, /lifestyle or /sections: the page and its metadata, so each route file is its filters. */
export function collectionRoute(kind: Kind, defs: (t: Dict) => FilterDef[]) {
  const list: readonly (Term & { about?: string; aboutAr?: string })[] = COLLECTIONS[kind].list;
  const tiles = tilesOf(kind);

  async function resolve(params: Params) {
    const { slug: path = [] } = await params;
    const term = list.find((l) => l.slug === path[0]);
    if (path.length > 1 || (path.length && !term)) notFound();
    const { lang, t } = await getI18n();
    return {
      slug: term?.slug,
      lang,
      t,
      title: term ? name(list, term.slug, lang) : t[kind].title,
      sub: (lang === "ar" ? term?.aboutAr : term?.about) ?? t[kind].sub,
    };
  }

  return {
    async generateMetadata({ params }: { params: Params }): Promise<Metadata> {
      const { slug, lang, title, sub } = await resolve(params);
      return { title, description: sub, alternates: alternates(lang, slug ? `/${kind}/${slug}` : `/${kind}`) };
    },

    async Page({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
      const { slug, lang, t, title, sub } = await resolve(params);
      /* the tile is the path's to choose, so `?look=` or `?component=` can't argue with it */
      const query = { ...(await searchParams), [COLLECTIONS[kind].param]: undefined };

      return (
        <FeedPage
          title={title}
          sub={sub}
          base={filterOf(kind, slug)}
          params={query}
          defs={defs(t)}
          intro={
            <>
              <nav aria-label={t.nav.collections} className="mt-5 flex w-fit border border-border">
                {KINDS.map((k) => (
                  <Link
                    key={k}
                    href={`/${k}`}
                    aria-current={k === kind ? "page" : undefined}
                    className={`px-3.5 py-2 text-[13px] font-bold transition-colors not-last:border-e not-last:border-border ${k === kind ? "bg-accent text-accent-fg" : "bg-surface hover:bg-bg-subtle"}`}
                  >
                    {t[k].title}
                  </Link>
                ))}
              </nav>
              <TileRail current={slug} label={t[kind].pick} className="scroll-x -mx-4 mt-3 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
                {/* one row that scrolls; a wide screen shows every tile, in rows of eight when there are more */}
                <ul className={`grid auto-cols-[148px] grid-flow-col gap-3 ${tiles.length > 8 ? "lg:grid-flow-row lg:grid-cols-8" : "lg:auto-cols-fr"}`}>
                  {tiles.map((l) => {
                    const on = l.slug === slug;
                    return (
                      <li key={l.slug}>
                        {/* the chosen tile leads back to all of them, as a pressed filter lets go */}
                        <Link
                          href={on ? `/${kind}` : `/${kind}/${l.slug}`}
                          scroll={false}
                          aria-current={on ? "page" : undefined}
                          className={`group block h-full border border-border transition-colors ${on ? "bg-accent text-accent-fg" : "bg-surface hover:bg-bg-subtle"}`}
                        >
                          <span className={`block overflow-hidden border-b border-border bg-bg-subtle ${kind === "sections" ? "aspect-[3/2]" : "aspect-[4/3]"}`}>
                            {l.cover ? (
                              // eslint-disable-next-line @next/next/no-img-element -- a small local still, already sized
                              <img src={l.cover} alt="" loading="lazy" className={`h-full w-full object-cover ${kind === "sections" ? "" : "object-top"} transition-transform duration-300 group-hover:scale-[1.04]`} />
                            ) : null}
                          </span>
                          <span className="block px-2.5 py-2">
                            <span className="block text-[12.5px] font-bold leading-snug">{name(list, l.slug, lang)}</span>
                            <span className={`mt-0.5 block text-[11.5px] tabular-nums ${on ? "" : "text-text-3"}`}>{plural(t.common.designs, l.n, lang)}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </TileRail>
            </>
          }
        />
      );
    },
  };
}
