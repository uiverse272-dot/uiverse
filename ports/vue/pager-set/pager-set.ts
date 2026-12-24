/** 1 … 5 [6] 7 … 24: always both ends, the page and its neighbours, and never a gap that hides one page */
export function pageList(page: number, pages: number, near = 1): (number | "gap")[] {
  const keep = new Set([1, pages]);
  for (let i = page - near; i <= page + near; i++) if (i >= 1 && i <= pages) keep.add(i);
  if (page <= 3 + near) for (let i = 1; i <= Math.min(pages, 3 + near * 2); i++) keep.add(i);
  if (page >= pages - 2 - near) for (let i = Math.max(1, pages - 2 - near * 2); i <= pages; i++) keep.add(i);
  const out: (number | "gap")[] = [];
  [...keep]
    .sort((a, b) => a - b)
    .forEach((n, i, all) => {
      const gap = i ? n - all[i - 1] : 1;
      if (gap === 2) out.push(n - 1);
      else if (gap > 2) out.push("gap");
      out.push(n);
    });
  return out;
}

export type PagerProps = { page: number; pages: number; onChange: (page: number) => void };
