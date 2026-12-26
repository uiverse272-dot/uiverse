/* the three collection pages share one place in the menu */
const COLLECTIONS = ["/looks", "/lifestyle", "/sections"];

/** Whether the menu entry for `href` is the page you're on, or one above it */
export const onPath = (pathname: string, href: string): boolean =>
  href === "/looks"
    ? COLLECTIONS.some((c) => pathname === c || pathname.startsWith(`${c}/`))
    : href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
