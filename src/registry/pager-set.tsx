"use client";

/**
 * Pagination set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Pagination page={page} pages={24} onChange={setPage} />
 *   <PageJump page={page} pages={24} onChange={setPage} />
 *   <PageScrubber page={page} pages={24} onChange={setPage} />
 *   <LoadMore shown={30} total={118} onMore={load} />
 *
 * Pages count from 1. Set --uv-accent on a parent to recolour them.
 */
import { useState } from "react";

const css = `
.uv-pager { --_a: var(--uv-accent, #9c1f2e); --_line: #cfcabd; display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
.uv-pager, .uv-pager * { box-sizing: border-box; }
.uv-pager button { min-width: 36px; height: 36px; margin: 0; padding: 0 6px; border: 0; border-radius: 18px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-pager button:hover:not(:disabled) { background: color-mix(in srgb, currentColor 10%, transparent); }
.uv-pager button:disabled { opacity: .3; cursor: default; }
.uv-pager button[aria-current] { background: var(--_a); color: #fff; }
.uv-pager :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-pager svg { display: block; width: 18px; height: 18px; margin: auto; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.uv-pager svg:dir(rtl) { transform: scaleX(-1); }
.uv-pager i { width: 26px; text-align: center; font-style: normal; opacity: .6; }
.uv-pager-jump { gap: 8px; }
.uv-pager-jump input { width: 52px; height: 34px; margin: 0; text-align: center; border: 1px solid; border-radius: 0; background: #fff; color: #1c1a17; font: inherit; }
.uv-pager-scrub { position: relative; height: 40px; }
.uv-pager-scrub::before { content: ""; position: absolute; left: 9px; right: 9px; height: 13px; background: repeating-linear-gradient(90deg, var(--_line) 0 1px, transparent 1px calc((100% - 1px) / var(--gaps))); }
.uv-pager-scrub input { position: relative; appearance: none; width: 100%; height: 40px; margin: 0; background: none; cursor: pointer; }
.uv-pager-scrub input::-webkit-slider-thumb { appearance: none; width: 14px; height: 24px; border: 0; border-radius: 5px; background: var(--_a); }
.uv-pager-scrub input::-moz-range-thumb { width: 14px; height: 24px; border: 0; border-radius: 5px; background: var(--_a); }
.uv-pager-more { flex-wrap: nowrap; gap: 16px; }
.uv-pager-more button { padding: 0 16px; border: 1px solid; border-radius: 0; white-space: nowrap; }
.uv-pager-more div { flex: 1; height: 3px; background: var(--_line); }
.uv-pager-more div i { display: block; width: auto; height: 100%; background: var(--_a); opacity: 1; transform-origin: 0 0; transition: transform .3s; }
.uv-pager-more div i:dir(rtl) { transform-origin: 100% 0; }
.uv-pager-more output { white-space: nowrap; opacity: .7; }
@media (max-width: 420px) { .uv-pager button { min-width: 30px; padding: 0 2px; } .uv-pager i { width: 18px; } .uv-pager-more button { padding: 0 12px; } }
@media (prefers-reduced-motion: reduce) { .uv-pager * { transition: none !important; } }
`;
const Style = () => <style href="uv-pager-set" precedence="medium">{css}</style>;

/** 1 … 5 [6] 7 … 24: always both ends, the page and its neighbours, and never a gap that hides one page */
export function pageList(page: number, pages: number, near = 1): (number | "gap")[] {
  const keep = new Set([1, pages]);
  for (let i = page - near; i <= page + near; i++) if (i >= 1 && i <= pages) keep.add(i);
  if (page <= 3 + near) for (let i = 1; i <= Math.min(pages, 3 + near * 2); i++) keep.add(i);
  if (page >= pages - 2 - near) for (let i = Math.max(1, pages - 2 - near * 2); i <= pages; i++) keep.add(i);
  const out: (number | "gap")[] = [];
  [...keep].sort((a, b) => a - b).forEach((n, i, all) => {
    const gap = i ? n - all[i - 1] : 1;
    if (gap === 2) out.push(n - 1);
    else if (gap > 2) out.push("gap");
    out.push(n);
  });
  return out;
}

type PagerProps = { page: number; pages: number; onChange: (page: number) => void };

function Arrow({ page, pages, onChange, by }: PagerProps & { by: 1 | -1 }) {
  const to = page + by;
  return (
    <button type="button" aria-label={by < 0 ? "Previous page" : "Next page"} disabled={to < 1 || to > pages} onClick={() => onChange(to)}>
      <svg viewBox="0 0 24 24"><path d={by < 0 ? "m14 6-6 6 6 6" : "m10 6 6 6-6 6"} /></svg>
    </button>
  );
}

export function Pagination({ near = 1, ...pager }: PagerProps & { /** neighbours on each side of the page */ near?: number }) {
  return (
    <nav className="uv-pager" aria-label="Pages">
      <Style />
      <Arrow {...pager} by={-1} />
      {pageList(pager.page, pager.pages, near).map((n, i) =>
        n === "gap" ? <i key={`gap${i}`}>…</i> : (
          <button key={n} type="button" aria-label={`Page ${n}`} aria-current={n === pager.page ? "page" : undefined} onClick={() => pager.onChange(n)}>{n}</button>
        ),
      )}
      <Arrow {...pager} by={1} />
    </nav>
  );
}

export function PageJump(pager: PagerProps) {
  const go = (input: HTMLInputElement) => {
    const n = Math.round(Number(input.value));
    if (n) pager.onChange(Math.max(1, Math.min(pager.pages, n)));
    else input.value = String(pager.page);
  };
  return (
    <div className="uv-pager uv-pager-jump">
      <Style />
      <Arrow {...pager} by={-1} />
      {/* the key resets the box when the page changes elsewhere */}
      <span>Page <input key={pager.page} defaultValue={pager.page} inputMode="numeric" aria-label="Go to page" onFocus={(e) => e.target.select()} onBlur={(e) => go(e.target)} onKeyDown={(e) => e.key === "Enter" && go(e.currentTarget)} /> of {pager.pages}</span>
      <Arrow {...pager} by={1} />
    </div>
  );
}

export function PageScrubber({ page, pages, onChange }: PagerProps) {
  return (
    <div className="uv-pager uv-pager-scrub" style={{ "--gaps": Math.max(1, pages - 1) } as React.CSSProperties}>
      <Style />
      <input type="range" min={1} max={pages} value={page} aria-label="Page" onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function LoadMore({ shown, total, onMore, label = "Load more" }: { shown: number; total: number; onMore: () => void; label?: string }) {
  return (
    <div className="uv-pager uv-pager-more">
      <Style />
      <button type="button" disabled={shown >= total} onClick={onMore}>{label}</button>
      <div><i style={{ transform: `scaleX(${Math.min(1, shown / total)})` }} /></div>
      <output>{shown} of {total}</output>
    </div>
  );
}

const PER = 5;
const letters = Array.from({ length: 118 }, (_, i) => ["To Harriet, from the lighthouse", "On the matter of the missing boat", "A recipe, with corrections", "Notes on the comet", "Regarding the piano", "Directions to the summer house"][(i * 7) % 6]);

export default function PagerSetExample() {
  const [page, setPage] = useState(6);
  const [shown, setShown] = useState(30);
  const pager = { page, pages: Math.ceil(letters.length / PER), onChange: setPage };
  const start = (page - 1) * PER;
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 680, padding: 24, background: "#f3f1ea", color: "#1c1a17", font: '16px/1.4 "Iowan Old Style", Palatino, Georgia, serif' }}>
      <h2 style={{ margin: 0, fontSize: 27, fontWeight: 600, borderBottom: "3px double" }}>The letters archive</h2>
      <ol start={start + 1} style={{ margin: 0, paddingInlineStart: 44, lineHeight: 2, listStyle: "decimal" }}>{letters.slice(start, start + PER).map((l, i) => <li key={start + i}>{l}</li>)}</ol>
      <Pagination {...pager} />
      <PageJump {...pager} />
      <PageScrubber {...pager} />
      <LoadMore shown={shown} total={letters.length} onMore={() => setShown(Math.min(letters.length, shown + PER))} label="Load 5 more" />
    </div>
  );
}
