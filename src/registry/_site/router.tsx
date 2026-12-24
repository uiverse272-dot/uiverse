"use client";

/**
 * The website's links and current page. Uiverse Originals, MIT: free to use and adapt. No dependencies.
 *
 * Pages only use `useSite` and `SiteLink`, so they don't care where addresses come from. In Next.js they are real URLs
 * (app/<site>/routes.tsx); anywhere else `HashSite` keeps the page after the # in the address, which needs no setup.
 */
import { createContext, use, useEffect, useSyncExternalStore, type ComponentProps, type ComponentType, type ElementType, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

export type SiteRoute = {
  page: string;
  /** The part after the page: "radish" in shop/radish. */
  item?: string;
  href: (to: string) => string;
  go: (to: string) => void;
  Link: ElementType;
};

export const SiteContext = createContext<SiteRoute>({ page: "", href: (to) => `#${to}`, go: (to) => { location.hash = to; }, Link: "a" });
export const useSite = () => use(SiteContext);

/** A link to a page of this site: <SiteLink to="shop">, or <SiteLink to="shop/radish">. */
export function SiteLink({ to, onClick, ...rest }: Omit<ComponentProps<"a">, "href"> & { to: string }) {
  const { page, item, href, go, Link } = useSite();
  const follow = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    go(to);
  };
  const here = to === (item ? `${page}/${item}` : page) ? "page" : to === page ? "true" : undefined;
  return <Link href={href(to)} aria-current={here} {...rest} onClick={follow} />;
}

/** Changes the page inside a view transition, where the browser has them and motion is welcome. */
export function turn(change: () => void | Promise<void>) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return void change();
  const move = document.startViewTransition(change);
  /* a transition can be skipped, by a hidden tab or a quicker click; the page still changes */
  move.ready.catch(() => {});
  move.finished.catch(() => {});
}

/** A new page starts at its top, with a screen reader on its heading. */
export function arrive() {
  scrollTo({ top: 0, behavior: "instant" });
  const h = document.querySelector<HTMLElement>("[data-site] h1");
  if (!h) return;
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
}

export type SitePages = Record<string, { title: string | ((item?: string) => string); page: ComponentType<{ item?: string }> }>;

const listen = (tell: () => void) => {
  const changed = () => turn(() => { flushSync(tell); arrive(); });
  addEventListener("hashchange", changed);
  return () => removeEventListener("hashchange", changed);
};
const read = (hash: string) => { try { return decodeURIComponent(hash.slice(1)).split("/"); } catch { return []; } };

/** The whole site in one component, for any React app. The first page is the home page. */
export function HashSite({ name, pages, layout: Layout }: { name: string; pages: SitePages; layout: ComponentType<{ children: ReactNode }> }) {
  const [id, rest] = read(useSyncExternalStore(listen, () => location.hash, () => ""));
  const page = Object.hasOwn(pages, id) ? id : Object.keys(pages)[0], item = page === id ? rest : undefined;
  const { title, page: Page } = pages[page], own = typeof title === "string" ? title : title(item), full = own ? `${own} | ${name}` : name;
  useEffect(() => {
    const before = document.title;
    document.title = full;
    return () => { document.title = before; };
  }, [full]);
  return (
    <SiteContext value={{ page, item, href: (to) => `#${to}`, go: (to) => { location.hash = to; }, Link: "a" }}>
      <Layout><Page key={`${page}/${item}`} item={item} /></Layout>
    </SiteContext>
  );
}
