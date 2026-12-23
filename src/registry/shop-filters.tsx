"use client";

/**
 * Shop filters. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   const [filters, setFilters] = useState(NO_FILTERS);
 *   <ShopFilters items={products} facets={[{ key: "size", label: "Size", look: "tiles", of: (p) => p.sizes }]}
 *     value={filters} onChange={setFilters} renderItem={(p) => <ProductCard {...p} />} />
 *
 * `value` is plain data, so it can live in the URL. Choices inside one facet widen the results and
 * facets narrow each other; every count says what you would get by picking it, and a choice that
 * leads nowhere switches itself off. In a narrow container the rail becomes a sheet behind a button.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

const css = `
.uv-shop, .uv-shop *, .uv-shop *::before, .uv-shop *::after { box-sizing: border-box; }
.uv-shop { --_a: var(--uv-accent, #a62f1f); --_bg: var(--uv-surface, #f5f3ed); --_ink: var(--uv-ink, #1d1b18); --_r: var(--uv-radius, 2px); --_paper: color-mix(in srgb, var(--_bg) 55%, #fff); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 14%, var(--_bg)); --_dim: color-mix(in srgb, var(--_ink) 22%, var(--_bg)); --_edge: color-mix(in srgb, var(--_ink) 48%, var(--_bg)); --_ease: cubic-bezier(.2, .7, .2, 1); container-type: inline-size; background: var(--_bg); color: var(--_ink); font: 14px/1.4 "Helvetica Neue", Arial, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-variant-numeric: tabular-nums; }
.uv-shop :where(h2, h3, p, fieldset) { margin: 0; padding: 0; border: 0; }
.uv-shop :where(button, input, select) { margin: 0; color: inherit; font: inherit; }
.uv-shop button { padding: 0; border: 0; background: none; cursor: pointer; }
.uv-shop :focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-shop svg.uv-shop-i { flex: none; width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.uv-shop-in > .uv-shop-rail { display: none; }

.uv-shop-group { border-bottom: 1px solid var(--_line); }
.uv-shop-rail > :last-child { border-bottom: 0; }
.uv-shop-group > summary { display: flex; align-items: center; gap: 8px; min-height: 42px; font-size: 13px; font-weight: 500; list-style: none; cursor: pointer; }
.uv-shop-group > summary::-webkit-details-marker { display: none; }
.uv-shop-group > summary > span { min-width: 0; margin-inline-start: auto; overflow: hidden; color: var(--_soft); font-size: 12.5px; font-weight: 400; text-overflow: ellipsis; white-space: nowrap; }
.uv-shop-group > summary > svg { transition: transform .2s var(--_ease); }
.uv-shop-group:not([open]) > summary > svg { transform: rotate(-90deg); }
.uv-shop-group:not([open]) > summary > svg:dir(rtl) { transform: rotate(90deg); }
.uv-shop-group > div { padding: 2px 0 14px; }
.uv-shop-row { display: flex; align-items: center; gap: 10px; min-height: 30px; font-size: 13.5px; cursor: pointer; }
.uv-shop-row em { margin-inline-start: auto; color: var(--_soft); font-size: 12.5px; font-style: normal; }
.uv-shop-row:has(:disabled) { opacity: .55; cursor: default; }
.uv-shop-row input { appearance: none; flex: none; display: grid; place-items: center; width: 16px; height: 16px; border: 1px solid var(--_edge); border-radius: var(--_r); background: var(--_paper); cursor: inherit; }
.uv-shop-row input:checked { border-color: var(--_ink); background: var(--_ink); }
.uv-shop-row input:not([role]):checked::after { content: ""; width: 5px; height: 9px; border: solid var(--_bg); border-width: 0 1.5px 1.5px 0; transform: translateY(-1px) rotate(45deg); }
.uv-shop-switch { min-height: 48px; font-size: 13px; font-weight: 500; }
.uv-shop-switch em { font-weight: 400; }
.uv-shop-row input[role] { position: relative; width: 32px; height: 20px; border: 0; border-radius: 10px; background: var(--_edge); transition: background .18s; }
.uv-shop-row input[role]::after { content: ""; position: absolute; top: 3px; inset-inline-start: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: inset-inline-start .18s var(--_ease); }
.uv-shop-row input[role]:checked { background: var(--_ink); }
.uv-shop-row input[role]:checked::after { inset-inline-start: 15px; background: var(--_bg); }
.uv-shop-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(36px, 1fr)); gap: 5px; }
.uv-shop-tiles button { min-height: 34px; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_paper); font-size: 12.5px; }
.uv-shop-tiles button:hover:not(:disabled) { border-color: var(--_ink); }
.uv-shop-tiles button[aria-pressed="true"] { border-color: var(--_ink); background: var(--_ink); color: var(--_bg); }
.uv-shop-tiles button:disabled { background: linear-gradient(to top right, transparent calc(50% - .5px), var(--_dim) 0 calc(50% + .5px), transparent 0); color: color-mix(in srgb, var(--_ink) 48%, var(--_bg)); cursor: default; }
.uv-shop-tiles[data-swatches] { gap: 7px; }
.uv-shop .uv-shop-tiles[data-swatches] button { min-height: 0; aspect-ratio: 1; border: 1px solid #0002; background: var(--c); }
.uv-shop-tiles[data-swatches] button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--_bg), 0 0 0 3.5px var(--_ink); }
.uv-shop-tiles[data-swatches] button:disabled { opacity: .3; }

.uv-shop-range { position: relative; margin: 2px 9px 0; cursor: pointer; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.uv-shop-bars { display: flex; align-items: flex-end; gap: 1px; height: 54px; }
.uv-shop-bars i { flex: 1; height: 100%; background: var(--_dim); transform: scaleY(var(--h)); transform-origin: bottom; transition: transform .24s var(--_ease); }
.uv-shop-bars i[data-in] { background: var(--_ink); }
.uv-shop-track { position: relative; height: 24px; margin-top: 1px; }
.uv-shop-track::before, .uv-shop-track::after { content: ""; position: absolute; top: 11px; inset-inline: -9px; height: 1px; background: var(--_edge); }
.uv-shop-track::after { inset-inline: var(--l) var(--r); height: 2px; background: var(--_a); }
/* the strip above them reads the pointer; these two are here for the keyboard and for screen readers */
.uv-shop-track input { appearance: none; position: absolute; z-index: 1; top: 0; inset-inline-start: -9px; width: calc(100% + 18px); height: 24px; padding: 0; border: 0; outline: 0; background: none; pointer-events: none; }
.uv-shop-track input::-webkit-slider-runnable-track { height: 18px; background: none; }
.uv-shop-track input::-moz-range-track { background: none; }
.uv-shop-track input::-webkit-slider-thumb { appearance: none; width: 18px; height: 18px; border: 1.5px solid var(--_ink); border-radius: 50%; background: var(--_paper); box-shadow: 0 1px 2px #1d1b1838; }
.uv-shop-track input::-moz-range-thumb { box-sizing: border-box; width: 18px; height: 18px; border: 1.5px solid var(--_ink); border-radius: 50%; background: var(--_paper); }
.uv-shop-track input:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-shop-track input:focus-visible::-moz-range-thumb { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-shop-money { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 8px; }
.uv-shop-money label { color: var(--_soft); font-size: 12px; }
.uv-shop-money span { display: flex; align-items: center; height: 36px; margin-top: 3px; padding: 0 8px; border: 1px solid var(--_edge); border-radius: var(--_r); background: var(--_paper); font-size: 13.5px; }
.uv-shop-money span:focus-within { outline: 2px solid var(--_ink); outline-offset: 1px; }
.uv-shop-money input { width: 100%; min-width: 0; padding: 0 3px; border: 0; outline: 0; background: none; color: var(--_ink); }

.uv-shop-main { min-width: 0; padding: 16px; outline: 0 !important; }
.uv-shop-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 12px; }
.uv-shop h2 { font: 500 27px/1.15 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; letter-spacing: -.012em; }
.uv-shop-head p { color: var(--_soft); font-size: 13.5px; }
.uv-shop-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; min-height: 56px; padding: 10px 0; }
.uv-shop .uv-shop-open { min-height: 40px; padding: 0 14px; border: 1px solid var(--_ink); border-radius: var(--_r); font-weight: 500; }
.uv-shop-chips { display: flex; flex-wrap: wrap; order: 1; flex: 1 1 100%; gap: 6px; }
.uv-shop-chips:empty { display: none; }
.uv-shop .uv-shop-chip { display: inline-flex; align-items: center; gap: 7px; min-height: 30px; padding: 0 9px 0 10px; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_paper); font-size: 13px; }
.uv-shop-chip:hover { border-color: var(--_ink); }
.uv-shop-chip i { width: 10px; height: 10px; border-radius: 1px; background: var(--c); box-shadow: inset 0 0 0 1px #0003; }
.uv-shop .uv-shop-clear { min-height: 30px; padding: 0 4px; color: var(--_soft); font-size: 13px; text-decoration: underline; text-underline-offset: 3px; }
.uv-shop-clear:hover { color: var(--_ink); }
.uv-shop-sort { display: flex; align-items: center; gap: 6px; margin-inline-start: auto; color: var(--_soft); font-size: 13.5px; }
.uv-shop-sort select { height: 40px; border: 0; background: none; color: var(--_ink); font-weight: 500; cursor: pointer; }
.uv-shop-sort option { background: var(--_paper); }
.uv-shop-grid { position: relative; display: grid; grid-template-columns: repeat(auto-fill, minmax(max(116px, 22%), 1fr)); gap: 24px 14px; }
.uv-shop-none { display: grid; justify-items: center; gap: 8px; padding: 48px 8px 64px; text-align: center; }
.uv-shop-none b { font: 500 23px/1.2 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; }
.uv-shop-none p { max-width: 46ch; color: var(--_soft); text-wrap: balance; }
.uv-shop .uv-shop-go { min-height: 46px; padding: 0 18px; border-radius: var(--_r); background: var(--_ink); color: var(--_bg); font-weight: 500; }
.uv-shop-none .uv-shop-go { margin-top: 12px; }

.uv-shop-sheet { inset: auto 0 0; width: min(100%, 640px); max-width: none; max-height: min(88dvh, 720px); margin: 0 auto; padding: 0; border: 0; border-radius: 10px 10px 0 0; background: var(--_bg); color: inherit; }
.uv-shop-sheet[open] { display: flex; flex-direction: column; animation: uv-shop-up .28s var(--_ease); }
@keyframes uv-shop-up { from { transform: translateY(100%); } }
.uv-shop-sheet::backdrop { background: #1d1b1866; }
.uv-shop-sheet > header, .uv-shop-sheet > footer { display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-bottom: 1px solid var(--_line); }
.uv-shop-sheet > header { justify-content: space-between; padding-inline-end: 6px; }
.uv-shop-sheet > header button { display: grid; place-items: center; width: 44px; height: 44px; }
.uv-shop-sheet > footer { border: 0; border-top: 1px solid var(--_line); }
.uv-shop-sheet .uv-shop-go { flex: 1; }
.uv-shop-sheet .uv-shop-rail { flex: 1; min-height: 0; padding: 0 16px; overflow-y: auto; overscroll-behavior: contain; }
.uv-shop-sheet .uv-shop-row { min-height: 38px; }
.uv-shop-sheet .uv-shop-tiles { grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); }
.uv-shop-sheet .uv-shop-tiles button { min-height: 44px; }
@container (min-width: 780px) {
  .uv-shop-in { display: grid; grid-template-columns: 264px minmax(0, 1fr); align-items: start; }
  .uv-shop-in > .uv-shop-rail { position: sticky; top: 0; display: block; max-height: 100dvh; padding-block: 8px 16px; padding-inline: 24px 20px; overflow-y: auto; scrollbar-width: thin; }
  .uv-shop-main { min-height: 100%; padding: 20px 24px 40px; border-inline-start: 1px solid var(--_line); }
  .uv-shop .uv-shop-open { display: none; }
  .uv-shop-chips { order: 0; flex: 1 1 0; }
}
@media (prefers-reduced-motion: reduce) { .uv-shop *, .uv-shop *::after { transition: none !important; animation: none !important; } }
`;

export type Filters = { /** what is chosen in each facet, by its key */ picked: Record<string, string[]>; /** left out when it covers everything */ price?: [low: number, high: number] };
export const NO_FILTERS: Filters = { picked: {} };

export type Facet<T> = {
  key: string;
  label: string;
  /** what an item counts as: one value, several, or true and false for a switch */
  of: (item: T) => string | string[] | boolean;
  look?: "list" | "tiles" | "swatches" | "switch";
  /** the choices, in order; otherwise they are read from the items */
  values?: string[];
  /** the CSS colour of a value, for look="swatches" */
  colour?: (value: string) => string;
};
export type Price<T> = { of: (item: T) => number; min: number; max: number; step?: number; /** such as "£" */ unit: string };
export type Sort<T> = { label: string; compare?: (a: T, b: T) => number };

const TEXT = {
  filters: "Filters", price: "Price", from: "From", to: "To", lowest: "Lowest price", highest: "Highest price", count: "{n} of {all} pieces", found: "{n} found", chosen: "{n} chosen", remove: "Remove {label}",
  clear: "Clear all", show: "Show {n} results", close: "Close filters", sort: "Sort", none: "Nothing fits all of that", why: "“{label}” rules out the most. Without it you would see {n}.",
};
type Text = typeof TEXT;
type Rules<T> = { facets: Facet<T>[]; price?: Price<T> };

const say = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));
const valuesOf = <T,>(facet: Facet<T>, item: T) => [facet.of(item)].flat().map(String);

/** Whether an item passes, leaving out one facet (or "price") if you name it. */
export function passes<T>(item: T, value: Filters, { facets, price }: Rules<T>, except?: string) {
  if (price && value.price && except !== "price" && (price.of(item) < value.price[0] || price.of(item) > value.price[1])) return false;
  return facets.every((f) => {
    const picked = value.picked[f.key];
    return f.key === except || !picked?.length || valuesOf(f, item).some((v) => picked.includes(v));
  });
}
const pick = (value: Filters, key: string, v: string): Filters => {
  const now = value.picked[key] ?? [];
  return { ...value, picked: { ...value.picked, [key]: now.includes(v) ? now.filter((x) => x !== v) : [...now, v] } };
};

const Icon = ({ d }: { d: string }) => <svg className="uv-shop-i" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function ShopFilters<T extends { id: string | number }>({ items, facets, price, value, onChange, renderItem, sorts, title, text }: {
  items: T[];
  facets: Facet<T>[];
  price?: Price<T>;
  value: Filters;
  onChange: (value: Filters) => void;
  /** also gets the filters, so a card can show the colour that was asked for */
  renderItem: (item: T, value: Filters) => ReactNode;
  /** the first is the order you start with; without `compare` it is the order of `items` */
  sorts?: Sort<T>[];
  title: string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}) {
  const t = { ...TEXT, ...text }, rules = { facets, price };
  const [sort, setSort] = useState(0);
  const [sheet, setSheet] = useState(false);
  const main = useRef<HTMLDivElement>(null), chips = useRef<HTMLDivElement>(null);
  const refocus = useRef<number>(null);

  const found = items.filter((item) => passes(item, value, rules));
  const compare = sorts?.[sort]?.compare;
  const list = compare ? [...found].sort(compare) : found;
  const chosen = [
    ...facets.flatMap((f) => (value.picked[f.key] ?? []).map((v) => ({ key: `${f.key} ${v}`, label: f.look === "switch" ? f.label : v, colour: f.colour?.(v), without: pick(value, f.key, v) }))),
    ...(price && value.price ? [{ key: "price", label: value.price.map((n) => price.unit + n).join("–"), colour: undefined, without: { ...value, price: undefined } }] : []),
  ];
  /* nothing left: find the one choice that is in the way the most */
  const blocker = list.length ? undefined : chosen.map((c) => ({ ...c, n: items.filter((item) => passes(item, c.without, rules)).length })).sort((a, b) => b.n - a.n)[0];

  /* a chip that was pressed is gone: go on to the next one, or to the results */
  useEffect(() => {
    if (refocus.current === null) return;
    const left = chips.current!.querySelectorAll<HTMLElement>("[data-chip]");
    (left[Math.min(refocus.current, left.length - 1)] ?? main.current!).focus({ preventScroll: true });
    refocus.current = null;
  });
  const change = (next: Filters, focusAt: number) => { refocus.current = focusAt; onChange(next); };

  const rail = <Rail items={items} rules={rules} value={value} onChange={onChange} text={t} />;
  return (
    <section className="uv-shop" aria-label={title}>
      <style href="uv-shop-filters" precedence="medium">{css}</style>
      <div className="uv-shop-in">
        {rail}
        <div className="uv-shop-main" ref={main} tabIndex={-1}>
          <div className="uv-shop-head"><h2>{title}</h2><p role="status">{say(t.count, { n: list.length, all: items.length })}</p></div>
          <div className="uv-shop-tools">
            <button type="button" className="uv-shop-open" aria-haspopup="dialog" onClick={() => setSheet(true)}>{t.filters}{chosen.length ? ` (${chosen.length})` : ""}</button>
            <div className="uv-shop-chips" ref={chips}>
              {chosen.map((c, i) => <button key={c.key} type="button" data-chip className="uv-shop-chip" aria-label={say(t.remove, { label: c.label })} onClick={() => change(c.without, i)}>{c.colour ? <i style={{ "--c": c.colour } as CSSProperties} /> : null}<bdi>{c.label}</bdi><Icon d="M6 6l12 12M18 6 6 18" /></button>)}
              {chosen.length ? <button type="button" className="uv-shop-clear" onClick={() => change(NO_FILTERS, 0)}>{t.clear}</button> : null}
            </div>
            {sorts ? <label className="uv-shop-sort">{t.sort}<select value={sort} onChange={(e) => setSort(Number(e.target.value))}>{sorts.map((s, i) => <option key={s.label} value={i}>{s.label}</option>)}</select></label> : null}
          </div>
          <Grid list={list} render={(item) => renderItem(item, value)} />
          {list.length ? null : (
            <div className="uv-shop-none">
              <b>{t.none}</b>
              {blocker ? <><p>{say(t.why, { label: blocker.label, n: blocker.n })}</p><button type="button" className="uv-shop-go" onClick={() => change(blocker.without, 0)}>{say(t.remove, { label: blocker.label })}</button></> : null}
            </div>
          )}
        </div>
      </div>
      {sheet ? <Sheet text={t} count={list.length} onClear={chosen.length ? () => onChange(NO_FILTERS) : undefined} onClose={() => setSheet(false)}>{rail}</Sheet> : null}
    </section>
  );
}

/** Lays out the results, and slides each one from where it was to where it is now. */
function Grid<T extends { id: string | number }>({ list, render }: { list: T[]; render: (item: T) => ReactNode }) {
  const cells = useRef(new Map<T["id"], HTMLElement>());
  const places = useRef(new Map<T["id"], { x: number; y: number }>());
  const grid = useRef<HTMLDivElement>(null);
  const order = list.map((i) => i.id).join();
  useLayoutEffect(() => {
    const was = places.current, still = !was.size || matchMedia("(prefers-reduced-motion: reduce)").matches;
    places.current = new Map([...cells.current].map(([id, el]) => [id, { x: el.offsetLeft, y: el.offsetTop }]));
    if (still) return;
    for (const [id, el] of cells.current) {
      const a = was.get(id), b = places.current.get(id)!, now = new DOMMatrix(getComputedStyle(el).transform); /* it may still be on its way */
      el.getAnimations().forEach((x) => x.cancel());
      const x = a ? a.x - b.x + now.e : 0, y = a ? a.y - b.y + now.f : 8;
      if (x || y) el.animate({ transform: [`translate(${x}px, ${y}px)`, "none"], opacity: [a ? 1 : 0, 1] }, { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
    }
  }, [order]);
  useEffect(() => {
    const seen = new ResizeObserver(() => { for (const [id, el] of cells.current) places.current.set(id, { x: el.offsetLeft, y: el.offsetTop }); });
    seen.observe(grid.current!);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="uv-shop-grid" ref={grid} role="list">
      {list.map((item) => <div key={item.id} role="listitem" ref={(el) => { cells.current.set(item.id, el!); return () => { cells.current.delete(item.id); }; }}>{render(item)}</div>)}
    </div>
  );
}

type RailProps<T> = { items: T[]; rules: Rules<T>; value: Filters; onChange: (value: Filters) => void; text: Text };

function Rail<T>({ items, rules, value, onChange, text }: RailProps<T>) {
  return (
    <div className="uv-shop-rail" role="group" aria-label={text.filters}>
      {rules.price ? <PriceRange items={items} rules={rules} value={value} onChange={onChange} text={text} price={rules.price} /> : null}
      {rules.facets.map((f) => {
        const picked = value.picked[f.key] ?? [], counts = new Map<string, number>();
        for (const item of items) if (passes(item, value, rules, f.key)) for (const v of new Set(valuesOf(f, item))) counts.set(v, (counts.get(v) ?? 0) + 1);
        const choice = (v: string) => ({ n: counts.get(v) ?? 0, on: picked.includes(v), off: !counts.get(v) && !picked.includes(v), toggle: () => onChange(pick(value, f.key, v)) });
        if (f.look === "switch") {
          const c = choice("true");
          return <label key={f.key} className="uv-shop-group uv-shop-row uv-shop-switch"><span>{f.label}</span><em>{c.n}</em><input type="checkbox" role="switch" checked={c.on} disabled={c.off} onChange={c.toggle} /></label>;
        }
        const values = f.values ?? [...new Set(items.flatMap((item) => valuesOf(f, item)))];
        return (
          <details key={f.key} className="uv-shop-group" open>
            <summary><Icon d="m6 9 6 6 6-6" />{f.label}<span>{picked.length > 2 ? say(text.chosen, { n: picked.length }) : picked.join(", ")}</span></summary>
            <div role="group" aria-label={f.label}>
              {f.look === "tiles" || f.look === "swatches" ? (
                <div className="uv-shop-tiles" data-swatches={f.look === "swatches" || undefined}>
                  {values.map((v) => { const c = choice(v); return <button key={v} type="button" aria-pressed={c.on} disabled={c.off} title={f.colour ? v : undefined} aria-label={`${v}, ${say(text.found, { n: c.n })}`} style={f.colour ? { "--c": f.colour(v) } as CSSProperties : undefined} onClick={c.toggle}>{f.colour ? null : v}</button>; })}
                </div>
              ) : values.map((v) => { const c = choice(v); return <label key={v} className="uv-shop-row"><input type="checkbox" checked={c.on} disabled={c.off} onChange={c.toggle} /><span>{v}</span><em>{c.n}</em></label>; })}
            </div>
          </details>
        );
      })}
    </div>
  );
}

const BARS = 36;
/** How the prices are spread. Each piece leans a little into its neighbours, so a small shop still makes a shape. */
function spread(prices: number[], min: number, max: number) {
  const bars = new Array<number>(BARS).fill(0);
  for (const p of prices) {
    const at = Math.min(BARS - 1, Math.max(0, Math.floor(((p - min) / (max - min)) * BARS)));
    [0.2, 0.55, 1, 0.55, 0.2].forEach((w, i) => { if (bars[at + i - 2] !== undefined) bars[at + i - 2] += w; });
  }
  return bars;
}

function PriceRange<T>({ items, rules, value, onChange, text, price }: RailProps<T> & { price: Price<T> }) {
  const { min, max, step = 5, unit } = price, [low, high] = value.price ?? [min, max];
  const strip = useRef<HTMLDivElement>(null), held = useRef<0 | 1 | null>(null);
  const bars = spread(items.filter((i) => passes(i, value, rules, "price")).map(price.of), min, max), peak = Math.max(1, ...spread(items.map(price.of), min, max));
  const share = (n: number) => ((n - min) / (max - min)) * 100;

  function set(a: number, b: number) {
    if (a !== low || b !== high) onChange({ ...value, price: a <= min && b >= max ? undefined : [a, b] });
  }
  /** Moves one handle, and stops it a step short of the other. */
  function move(end: 0 | 1, n: number) {
    const to = Math.max(min, Math.min(max, min + Math.round((n - min) / step) * step));
    if (end) set(low, Math.max(to, low + step));
    else set(Math.min(to, high - step), high);
  }
  function follow(e: PointerEvent<HTMLDivElement>) {
    if (e.type === "pointermove" && held.current === null) return;
    const box = e.currentTarget.getBoundingClientRect(), rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const n = min + ((rtl ? box.right - e.clientX : e.clientX - box.left) / box.width) * (max - min);
    if (e.type === "pointerdown") {
      if (e.button) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current = Math.abs(n - low) < Math.abs(n - high) || (low === high && n < low) ? 0 : 1;
      strip.current!.querySelectorAll("input")[held.current].focus({ preventScroll: true });
    }
    move(held.current!, n);
  }
  const drop = () => { held.current = null; };
  return (
    <details className="uv-shop-group" open>
      <summary><Icon d="m6 9 6 6 6-6" />{text.price}<span>{value.price ? <bdi>{`${unit}${low}–${unit}${high}`}</bdi> : null}</span></summary>
      <div role="group" aria-label={text.price}>
        <div className="uv-shop-range" ref={strip} onPointerDown={follow} onPointerMove={follow} onPointerUp={drop} onPointerCancel={drop}>
          <div className="uv-shop-bars" aria-hidden="true">
            {bars.map((n, i) => { const mid = min + ((i + 0.5) / BARS) * (max - min); return <i key={i} data-in={(mid >= low && mid <= high) || undefined} style={{ "--h": n ? 0.05 + (0.95 * n) / peak : 0 } as CSSProperties} />; })}
          </div>
          <div className="uv-shop-track" style={{ "--l": `${share(low)}%`, "--r": `${100 - share(high)}%` } as CSSProperties}>
            <input type="range" min={min} max={max} step={step} value={low} aria-label={text.lowest} aria-valuetext={unit + low} onChange={(e) => move(0, Number(e.target.value))} />
            <input type="range" min={min} max={max} step={step} value={high} aria-label={text.highest} aria-valuetext={unit + high} onChange={(e) => move(1, Number(e.target.value))} />
          </div>
        </div>
        <div className="uv-shop-money">
          <Amount label={text.from} unit={unit} value={low} onCommit={(n) => (n > high ? set(high, Math.min(max, n)) : move(0, n))} />
          <Amount label={text.to} unit={unit} value={high} onCommit={(n) => (n < low ? set(Math.max(min, n), low) : move(1, n))} />
        </div>
      </div>
    </details>
  );
}

/** Typed freely, and used when you leave it or press Enter. */
function Amount({ label, unit, value, onCommit }: { label: string; unit: string; value: number; onCommit: (n: number) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string>();
  const commit = () => {
    const n = parseInt((draft ?? "").replace(/\D/g, ""), 10);
    setDraft(undefined);
    if (!Number.isNaN(n)) onCommit(n);
  };
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <span dir="ltr">{unit}<input id={id} inputMode="numeric" autoComplete="off" value={draft ?? value} onChange={(e) => setDraft(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") commit(); }} /></span>
    </div>
  );
}

function Sheet({ text, count, onClear, onClose, children }: { text: Text; count: number; onClear?: () => void; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);
  const close = () => dialog.current!.close();
  return (
    <dialog ref={dialog} className="uv-shop-sheet" aria-label={text.filters} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <header><h2>{text.filters}</h2><button type="button" aria-label={text.close} onClick={close}><Icon d="M6 6l12 12M18 6 6 18" /></button></header>
      {children}
      <footer>{onClear ? <button type="button" className="uv-shop-clear" onClick={onClear}>{text.clear}</button> : null}<button type="button" className="uv-shop-go" onClick={close}><span aria-live="polite">{say(text.show, { n: count })}</span></button></footer>
    </dialog>
  );
}

/* From here on it is a sample: an invented shop, with drawn clothes and made-up prices. */
type Garment = { id: number; name: string; kind: "T-shirts" | "Shirts" | "Knitwear" | "Trousers"; price: number; colours: string[]; sizes: string[]; stock: boolean };
const COLOURS: Record<string, string> = { Ecru: "#e6dfcd", Camel: "#b4874f", Rust: "#a24f2c", Oxblood: "#5e2026", Forest: "#2f4b3b", Olive: "#6d6c42", Chambray: "#8ba1b5", Indigo: "#2a3b5e", Charcoal: "#37393d" };
const TOPS = ["S", "M", "L", "XL"], WAISTS = ["30", "32", "34", "36"];
const piece = (id: number, name: string, kind: Garment["kind"], price: number, colours: string, sizes: string[], stock = true): Garment => ({ id, name, kind, price, colours: colours.split(" "), sizes, stock });
const CLOTHES = [
  piece(1, "Heavy oxford shirt", "Shirts", 88, "Ecru Chambray Forest", TOPS), piece(2, "Lambswool crew", "Knitwear", 124, "Oxblood Camel Forest", TOPS), piece(3, "Pocket tee", "T-shirts", 38, "Ecru Charcoal Rust", TOPS), piece(4, "Pleated cord trouser", "Trousers", 135, "Olive Camel", WAISTS),
  piece(5, "Brushed work shirt", "Shirts", 96, "Rust Indigo", ["M", "L"]), piece(6, "Fisherman jumper", "Knitwear", 188, "Ecru Indigo", ["S", "M", "L"]), piece(7, "Boxy tee", "T-shirts", 34, "Forest Ecru", ["S", "M"]), piece(8, "Straight chino", "Trousers", 92, "Camel Charcoal Olive", WAISTS),
  piece(9, "Band collar shirt", "Shirts", 84, "Chambray", ["S", "XL"], false), piece(10, "Merino fine knit", "Knitwear", 98, "Charcoal Oxblood", TOPS), piece(11, "Loopback tee", "T-shirts", 55, "Indigo Chambray", ["L", "XL"]), piece(12, "Selvedge jean", "Trousers", 165, "Indigo", ["32", "34"], false),
];
const CUTS: Record<Garment["kind"], string> = {
  "T-shirts": "M84 74 104 62Q120 74 136 62L156 74 196 112 172 138 158 126V244H82V126L68 138 44 112Z",
  Shirts: "M86 62 104 50 120 64 136 50 154 62Q170 66 176 84L204 196 178 204 158 130V244Q120 258 82 244V130L62 204 36 196 64 84Q70 66 86 62ZM120 64V250",
  Knitwear: "M84 66 104 52Q120 66 136 52L156 66Q174 72 180 94L206 202 182 210 160 134V238H80V134L58 210 34 202 60 94Q66 72 84 66ZM80 226H160",
  Trousers: "M88 44H152L168 256H130L120 108 110 256H72ZM87 58H153",
};

export default function ShopFiltersExample() {
  const [filters, setFilters] = useState<Filters>({ picked: { kind: ["Shirts", "Knitwear"] }, price: [60, 160] });
  return (
    <ShopFilters
      title="Autumn wardrobe" items={CLOTHES} value={filters} onChange={setFilters} price={{ of: (g) => g.price, min: 20, max: 200, unit: "£" }}
      facets={[
        { key: "kind", label: "Category", of: (g) => g.kind, values: Object.keys(CUTS) },
        { key: "size", label: "Size", look: "tiles", of: (g) => g.sizes, values: [...TOPS, ...WAISTS] },
        { key: "colour", label: "Colour", look: "swatches", of: (g) => g.colours, values: Object.keys(COLOURS), colour: (c) => COLOURS[c] },
        { key: "stock", label: "In stock only", look: "switch", of: (g) => g.stock },
      ]}
      sorts={[{ label: "Featured" }, { label: "Price, low to high", compare: (a, b) => a.price - b.price }, { label: "Price, high to low", compare: (a, b) => b.price - a.price }]}
      renderItem={(g, { picked }) => {
        const shown = g.colours.find((c) => picked.colour?.includes(c)) ?? g.colours[0]; /* the colour you filtered by, if it comes in it */
        return (
          <article>
            <svg viewBox="0 0 240 300" role="img" aria-label={`${g.name} in ${shown}`} style={{ display: "block", width: "100%", background: "#e8e4da", opacity: g.stock ? 1 : 0.6 }}><path d={CUTS[g.kind]} fill={COLOURS[shown]} stroke="#1d1b1866" strokeLinejoin="round" /></svg>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0 8px", paddingTop: 8 }}><h3 style={{ fontSize: 13.5, fontWeight: 500 }}>{g.name}</h3><span>£{g.price}</span></div>
            <p style={{ color: "#625e55", fontSize: 12.5 }}>{g.stock ? shown : "Sold out"}</p>
          </article>
        );
      }}
    />
  );
}
