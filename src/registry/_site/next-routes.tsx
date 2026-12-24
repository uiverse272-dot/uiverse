"use client";

/** Gives the site real addresses in Next.js. Moving the folder? Change `base` in layout.tsx; "" puts the site at the root. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { SiteContext, arrive, turn } from "@/registry/_site/router";

export function Routes({ base, home, children }: { base: string; home: string; children: ReactNode }) {
  const path = usePathname(), router = useRouter(), arrived = useRef<(() => void) | null>(null);
  const [page = home, item] = path.slice(base.length).split("/").filter(Boolean).map(decodeURIComponent);
  const href = (to: string) => (to === home ? base || "/" : `${base}/${to}`);

  useLayoutEffect(() => {
    if (!arrived.current) return;
    arrive();
    arrived.current();
    arrived.current = null;
  }, [path]);

  const go = (to: string) => {
    if (href(to) === path) return;
    turn(() => new Promise<void>((done) => {
      arrived.current = done;
      router.push(href(to));
      /* a slow page shouldn't hold the screen still */
      setTimeout(done, 700);
    }));
  };
  return <SiteContext value={{ page, item, href, go, Link }}>{children}</SiteContext>;
}
