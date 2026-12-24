export type SnoozeOption = { label: string; /** "Wed 09:00" */ until: string; value: string };

export type Tab = "all" | "mentions" | "unread";

export const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";

export const check = "m5 12.5 4.5 4.5L19 7.5",
  cross = "M6 6l12 12M18 6 6 18",
  clock = "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 7.5V12l3 2",
  ring = "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z";

/* under the button that opens it, or above when there is more room there; always inside the window */
export function place(el: HTMLElement, by: Element, width: number, height: number) {
  const r = by.getBoundingClientRect(),
    page = document.documentElement.clientWidth,
    w = Math.min(width, page - 16);
  const left = getComputedStyle(by).direction === "rtl" ? r.left : r.right - w;
  const below = innerHeight - r.bottom - 14,
    above = r.top - 14,
    up = below < height && above > below;
  Object.assign(el.style, {
    left: `${Math.max(8, Math.min(page - w - 8, left))}px`,
    top: up ? "auto" : `${r.bottom + 6}px`,
    bottom: up ? `${innerHeight - r.top + 6}px` : "auto",
    maxHeight: `${up ? above : below}px`,
  });
}
