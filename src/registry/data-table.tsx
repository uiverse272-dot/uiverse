"use client";

/**
 * Data table. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DataTable label="Customers" rows={rows} getId={(r) => r.id} columns={[
 *     { key: "name", label: "Customer", value: (r) => r.name },
 *     { key: "mrr", label: "MRR", value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: "end" },
 *   ]} />
 *
 * Search, sorting, pages and row selection (shift-click takes a range). `value` is what a column
 * sorts and searches by; `render` is what it shows. `actions` fills the bar that appears once rows
 * are picked. Set --uv-accent on a parent to recolour it.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

const css = `
.uv-table, .uv-table * { box-sizing: border-box; }
.uv-table { --_a: var(--uv-accent, #cf3a17); --_line: #e8e7e2; --_soft: #63625c; --_tint: #f7f6f3; overflow: hidden; background: #fff; color: #141413; font-size: 13px; line-height: 18px; font-variant-numeric: tabular-nums; }
.uv-table button, .uv-table input { margin: 0; font: inherit; color: inherit; }
.uv-table button { padding: 0; border: 0; background: none; cursor: pointer; }
.uv-table :focus-visible { outline: 2px solid var(--_a); outline-offset: -2px; }
.uv-table-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-height: 58px; padding: 12px 20px; }
.uv-table-tools > input { flex: 0 1 280px; min-width: 0; height: 34px; padding: 0 12px; border: 1px solid #c9c8c0; border-radius: 6px; background: #fff; }
.uv-table-tools > input::placeholder { color: #6f6e67; opacity: 1; }
.uv-table-tools > :last-child { margin-inline-start: auto; }
.uv-table-picked { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; width: 100%; }
.uv-table-scroll { position: relative; overflow: auto; border-block: 1px solid var(--_line); }
.uv-table table { width: 100%; border-collapse: separate; border-spacing: 0; }
.uv-table th, .uv-table td { padding: 0 12px; border-bottom: 1px solid var(--_line); text-align: start; font-weight: 400; white-space: nowrap; }
.uv-table tbody tr:last-child > * { border-bottom: 0; }
.uv-table thead th { height: 36px; color: var(--_soft); font-size: 12px; font-weight: 500; }
.uv-table tbody :is(th, td) { height: 50px; background: var(--_row, #fff); transition: background-color .12s; }
.uv-table tbody tr:hover { --_row: var(--_tint); }
.uv-table tbody tr[aria-selected="true"] { --_row: color-mix(in srgb, var(--_a) 7%, #fff); }
.uv-table [data-end] { text-align: end; }
.uv-table .uv-table-check { position: sticky; inset-inline-start: 0; z-index: 1; width: 48px; padding: 0; background: var(--_row, #fff); }
.uv-table-check label { display: flex; align-items: center; height: 100%; min-height: 36px; padding-inline-start: 20px; cursor: pointer; user-select: none; }
.uv-table [type="checkbox"] { width: 16px; height: 16px; accent-color: var(--_a); cursor: pointer; }
.uv-table-sort { display: inline-flex; align-items: center; gap: 5px; height: 36px; }
.uv-table [data-end] > .uv-table-sort { flex-direction: row-reverse; }
.uv-table-sort:hover, [aria-sort] > .uv-table-sort { color: #141413 !important; }
.uv-table-sort svg { width: 12px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; opacity: 0; transition: transform .2s, opacity .12s; }
.uv-table-sort:hover svg { opacity: .5; }
[aria-sort] > .uv-table-sort svg { opacity: 1; }
[aria-sort="descending"] > .uv-table-sort svg { transform: rotate(180deg); }
.uv-table .uv-table-none { height: 140px; color: var(--_soft); text-align: center; }
.uv-table-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 20px; color: var(--_soft); }
.uv-table-foot > div { display: flex; gap: 6px; }
.uv-table-btn, .uv-table-foot button { height: 32px; padding: 0 12px !important; border: 1px solid #d6d5ce !important; border-radius: 6px; background: #fff !important; color: #141413 !important; font-weight: 500 !important; }
.uv-table-btn:hover, .uv-table-foot button:hover:not(:disabled) { background: var(--_tint) !important; }
.uv-table-foot button:disabled { opacity: .45; cursor: default; }
@media (prefers-reduced-motion: reduce) { .uv-table * { transition: none !important; } }
`;

export type Column<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  align?: "start" | "end";
};

/** A checkbox that can be half ticked, and reports whether Shift was held. */
function Tick({ on, some, label, onChange }: { on: boolean; some?: boolean; label: string; onChange: (shift: boolean) => void }) {
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { box.current!.indeterminate = Boolean(some); }, [some]);
  return <label><input ref={box} type="checkbox" aria-label={label} checked={on} onChange={(e) => onChange((e.nativeEvent as MouseEvent).shiftKey)} /></label>;
}

export function DataTable<T>({
  rows, columns, getId, label, pageSize = 8, actions, toolbar, sort: first,
}: {
  rows: T[];
  columns: Column<T>[];
  getId: (row: T) => string;
  label: string;
  pageSize?: number;
  /** what you can do with the picked rows; leave it out for a table without checkboxes */
  actions?: (ids: string[], clear: () => void) => ReactNode;
  /** beside the search, such as filters or an Add button */
  toolbar?: ReactNode;
  sort?: { key: string; down?: boolean };
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(first ?? null);
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const from = useRef<string | null>(null);

  const q = query.trim().toLowerCase();
  const found = q ? rows.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(q))) : [...rows];
  const by = columns.find((c) => c.key === sort?.key);
  if (by) {
    found.sort((a, b) => {
      const x = by.value(a), y = by.value(b);
      const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort!.down ? -d : d;
    });
  }
  const pages = Math.max(1, Math.ceil(found.length / pageSize));
  const at = Math.min(page, pages - 1); /* rows may have been removed since */
  const shown = found.slice(at * pageSize, (at + 1) * pageSize);
  const ids = shown.map(getId);
  const chosen = rows.map(getId).filter((id) => picked.includes(id));
  const here = ids.filter((id) => chosen.includes(id)).length;

  function pick(id: string, shift: boolean) {
    const on = !chosen.includes(id);
    const a = shift && from.current ? ids.indexOf(from.current) : -1, b = ids.indexOf(id);
    const range = a < 0 ? [id] : ids.slice(Math.min(a, b), Math.max(a, b) + 1);
    from.current = id;
    setPicked(on ? [...new Set([...chosen, ...range])] : chosen.filter((x) => !range.includes(x)));
  }
  return (
    <div className="uv-table">
      <style href="uv-data-table" precedence="medium">{css}</style>
      <div className="uv-table-tools">
        {actions && chosen.length ? (
          <div className="uv-table-picked"><b role="status">{chosen.length} selected</b>{actions(chosen, () => setPicked([]))}<button type="button" className="uv-table-btn" onClick={() => setPicked([])}>Clear</button></div>
        ) : (
          <><input type="search" placeholder="Search" aria-label={`Search ${label.toLowerCase()}`} value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} />{toolbar}</>
        )}
      </div>
      <div className="uv-table-scroll" tabIndex={0} role="region" aria-label={label}>
        <table aria-label={label}>
          <thead>
            <tr>
              {actions ? <th className="uv-table-check"><Tick label="Select this page" on={here > 0 && here === ids.length} some={here > 0 && here < ids.length} onChange={() => setPicked(here === ids.length ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])])} /></th> : null}
              {columns.map((c) => {
                const on = sort?.key === c.key;
                return (
                  <th key={c.key} scope="col" data-end={c.align === "end" || undefined} aria-sort={on ? (sort!.down ? "descending" : "ascending") : undefined}>
                    <button type="button" className="uv-table-sort" onClick={() => { setSort({ key: c.key, down: on && !sort!.down }); setPage(0); }}>{c.label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" /></svg></button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, r) => {
              const id = ids[r], on = chosen.includes(id);
              return (
                <tr key={id} aria-selected={actions ? on : undefined}>
                  {actions ? <td className="uv-table-check"><Tick label={`Select ${columns[0].value(row)}`} on={on} onChange={(shift) => pick(id, shift)} /></td> : null}
                  {columns.map((c, i) => {
                    const cell = c.render ? c.render(row) : c.value(row), end = c.align === "end" || undefined;
                    return i ? <td key={c.key} data-end={end}>{cell}</td> : <th key={c.key} scope="row" data-end={end}>{cell}</th>;
                  })}
                </tr>
              );
            })}
            {shown.length ? null : <tr><td className="uv-table-none" colSpan={columns.length + 1}>{q ? `Nothing matches “${query.trim()}”.` : "Nothing here yet."}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="uv-table-foot">
        <span role="status">{found.length ? `${at * pageSize + 1}–${at * pageSize + shown.length} of ${found.length}` : "0 results"}</span>
        <div><button type="button" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</button><button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</button></div>
      </div>
    </div>
  );
}

type Customer = { id: string; name: string; plan: string; status: "Active" | "Trial" | "Past due"; mrr: number; seats: number };
const names = "Alder & Finch,Bright Quay,Cobalt Yard,Dovetail Press,Ember Row,Fern Station,Gullwing,Hollow Oak,Inkwell Labs,Juniper Mill,Kestrel Bay,Lantern House,Moss & Tide,Northlight,Osprey Works,Pebble Court".split(",");
const customers: Customer[] = names.map((name, i) => ({ id: `c${i}`, name, plan: ["Starter", "Team", "Scale"][(i * 5) % 3], status: (["Active", "Active", "Trial", "Active", "Past due"] as const)[(i * 3) % 5], mrr: ((i * 137) % 23) * 40 + 29, seats: ((i * 7) % 19) + 1 }));
const tone = { Active: "#17723f", Trial: "#2a56b8", "Past due": "#b3261e" };

export default function DataTableExample() {
  const [rows, setRows] = useState(customers);
  const [gone, setGone] = useState<Customer[] | null>(null);
  return (
    <div style={{ maxWidth: 860, border: "1px solid #e8e7e2", borderRadius: 10, overflow: "hidden", fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>
      <DataTable
        label="Customers" rows={rows} getId={(r) => r.id} sort={{ key: "mrr", down: true }}
        columns={[
          { key: "name", label: "Customer", value: (r) => r.name, render: (r) => <b style={{ fontWeight: 500 }}>{r.name}</b> },
          { key: "status", label: "Status", value: (r) => r.status, render: (r) => <span style={{ color: tone[r.status] }}>● {r.status}</span> },
          { key: "plan", label: "Plan", value: (r) => r.plan },
          { key: "seats", label: "Seats", value: (r) => r.seats, align: "end" },
          { key: "mrr", label: "MRR", value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: "end" },
        ]}
        toolbar={gone ? <button type="button" className="uv-table-btn" onClick={() => { setRows(gone); setGone(null); }}>Undo delete</button> : null}
        actions={(ids, clear) => <button type="button" className="uv-table-btn" onClick={() => { setGone(rows); setRows(rows.filter((r) => !ids.includes(r.id))); clear(); }}>Delete</button>}
      />
    </div>
  );
}
