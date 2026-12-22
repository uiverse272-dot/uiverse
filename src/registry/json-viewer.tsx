"use client";

/**
 * JSON explorer. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <JsonViewer data={response} />
 *   <JsonViewer data={data} onChange={setData} folded={["$.boats[1]"]} />
 *
 * Fold branches, search keys and values, click a value to copy its path. Pass `onChange` to allow
 * editing: bad JSON says which line broke and never reaches you.
 */
import { useRef, useState, type ReactNode } from "react";

const css = `
.uv-json, .uv-json * { box-sizing: border-box; }
.uv-json { --_soft: #667a80; --_line: #e2d8bc; --_side: #f4ebd2; display: grid; grid-template-rows: auto 1fr auto; height: 100%; min-height: 0; overflow: hidden; background: #fdf6e3; color: #3a4a50; font: 13px/22px "SF Mono", Menlo, Consolas, monospace; text-align: left; }
.uv-json button, .uv-json input, .uv-json textarea { margin: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }
.uv-json button { cursor: pointer; }
.uv-json :focus-visible { outline: 2px solid var(--uv-accent, #1f6fb0); outline-offset: -2px; }
.uv-json-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px 12px; background: var(--_side); border-bottom: 1px solid var(--_line); }
.uv-json-bar input { flex: 1 1 150px; min-width: 0; height: 36px; padding: 0 11px; border: 1px solid #b9ad8a; border-radius: 7px; background: #fdf6e3; }
.uv-json-bar button { height: 36px; padding: 0 12px; border: 1px solid #b9ad8a; border-radius: 7px; }
.uv-json-bar button:hover { background: #fdf6e3; }
.uv-json-bar button[aria-pressed="true"] { background: #3a4a50; border-color: #3a4a50; color: #fdf6e3; }
.uv-json-tree { overflow: auto; padding: 12px 8px 24px; }
.uv-json textarea { width: 100%; height: 100%; min-height: 200px; padding: 12px 18px; resize: none; }
.uv-json .uv-json-row { display: flex; align-items: flex-start; width: 100%; padding: 0 8px 0 calc(var(--d) * 20px + 4px); border-radius: 5px; text-align: left; background: repeating-linear-gradient(90deg, transparent 0 19px, var(--_line) 19px 20px) 12px 0 / calc(var(--d) * 20px) 100% no-repeat; }
.uv-json-row:hover, .uv-json-row:focus-visible { background-color: #efe4c4 !important; }
.uv-json-row > i { flex: none; width: 18px; color: var(--_soft); font-style: normal; text-align: center; transition: transform .15s; }
.uv-json-row[aria-expanded="true"] > i { transform: rotate(90deg); }
.uv-json-row > b { flex: none; margin-right: 1ch; font-weight: 400; color: #1f6fb0; }
.uv-json-row > span { min-width: 0; overflow-wrap: anywhere; }
.uv-json-string { color: #1d7a70; } .uv-json-number { color: #b3416b; } .uv-json-boolean { color: #9a5b00; } .uv-json-null, .uv-json-hint { color: var(--_soft); }
.uv-json-chip { display: inline-block; width: 12px; height: 12px; margin-right: 7px; border: 1px solid #0003; border-radius: 3px; vertical-align: -1px; }
.uv-json mark { border-radius: 2px; background: #ffd84d; color: inherit; }
.uv-json-foot { display: flex; justify-content: space-between; gap: 12px; min-height: 39px; padding: 8px 14px; background: var(--_side); border-top: 1px solid var(--_line); }
.uv-json-foot > :first-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-json-foot > [data-bad] { color: #b0281e; white-space: normal; }
.uv-json-foot > :last-child { flex: none; color: var(--_soft); }
@media (prefers-reduced-motion: reduce) { .uv-json * { transition: none !important; } }
`;

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Row = { key: string; value: Json; path: string; depth: number; kids: number; open: boolean };

const isBox = (v: Json): v is Json[] | { [key: string]: Json } => v !== null && typeof v === "object";
const kindOf = (v: Json) => (v === null ? "null" : Array.isArray(v) ? "list" : typeof v);
const pathTo = (path: string, key: string, inList: boolean) => (inList ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`);
const matches = (q: string, key: string, v: Json) => q !== "" && ((!/^\d+$/.test(key) && key.toLowerCase().includes(q)) || (!isBox(v) && String(v).toLowerCase().includes(q)));
const holds = (q: string, v: Json): boolean => isBox(v) && Object.entries(v).some(([k, x]) => matches(q, k, x) || holds(q, x));

function rowsOf(root: Json, folded: Set<string>, q: string): Row[] {
  const rows: Row[] = [];
  const walk = (key: string, value: Json, path: string, depth: number) => {
    const kids = isBox(value) ? Object.entries(value) : [];
    /* a search opens whatever hides a match */
    const open = kids.length > 0 && (!folded.has(path) || (q !== "" && holds(q, value)));
    rows.push({ key, value, path, depth, kids: kids.length, open });
    if (open) for (const [k, v] of kids) walk(k, v, pathTo(path, k, Array.isArray(value)), depth + 1);
  };
  walk("root", root, "$", 0);
  return rows;
}
function branches(v: Json, path = "$"): string[] {
  if (!isBox(v)) return [];
  return Object.entries(v).flatMap(([k, x]) => { const p = pathTo(path, k, Array.isArray(v)); return isBox(x) ? [p, ...branches(x, p)] : []; });
}
/* browsers don't agree on saying where JSON broke, and some don't say: walk it to the first bad character */
function whereBroken(s: string) {
  let i = 0;
  const token = (re: RegExp) => { re.lastIndex = i; const m = re.exec(s); if (m) i += m[0].length; return m !== null; };
  const is = (c: string) => { token(/\s*/y); if (s[i] !== c) return false; i++; return true; };
  const text = () => { token(/\s*/y); return token(/"(?:[^"\\\n]|\\.)*"/y); };
  const value = (): boolean => {
    for (const [open, close] of ["{}", "[]"]) {
      if (!is(open)) continue;
      if (is(close)) return true;
      do if ((open === "{" && !(text() && is(":"))) || !value()) return false; while (is(","));
      return is(close);
    }
    return text() || token(/(?:-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)(?!\w)/y);
  };
  value();
  token(/\s*/y);
  const before = s.slice(0, i).split("\n");
  return `line ${before.length}, column ${before[before.length - 1].length + 1}`;
}

function Lit({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  return i < 0 ? text : <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}
function Value({ row, q }: { row: Row; q: string }): ReactNode {
  const { value: v, kids } = row;
  if (isBox(v)) return <span className="uv-json-hint">{kids ? `${kids} ${Array.isArray(v) ? "item" : "key"}${kids > 1 ? "s" : ""}` : Array.isArray(v) ? "empty list" : "empty"}</span>;
  if (typeof v !== "string") return <span className={`uv-json-${kindOf(v)}`}><Lit text={String(v)} q={q} /></span>;
  return <span className="uv-json-string">{/^#[0-9a-f]{6}$/i.test(v) ? <i className="uv-json-chip" style={{ background: v }} /> : null}&quot;<Lit text={v} q={q} />&quot;</span>;
}

export function JsonViewer({ data, onChange, folded: first = [], label = "JSON" }: { data: Json; onChange?: (data: Json) => void; /** paths that start folded, such as "$.items[0]" */ folded?: string[]; label?: string }) {
  const [folded, setFolded] = useState(() => new Set(first));
  const [query, setQuery] = useState("");
  const [at, setAt] = useState("$");
  const [copied, setCopied] = useState("");
  const [draft, setDraft] = useState<string | null>(null);
  const tree = useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();
  const rows = rowsOf(data, folded, q);
  const active = rows.find((r) => r.path === at) ?? rows[0];
  const all = branches(data);
  const allFolded = all.length > 0 && all.every((p) => folded.has(p));
  let error = "";
  if (draft !== null) try { JSON.parse(draft); } catch { error = `Something's off at ${whereBroken(draft)}`; }

  function flip(path: string) {
    const next = new Set(folded);
    if (!next.delete(path)) next.add(path);
    setFolded(next);
  }
  async function press(row: Row) {
    setAt(row.path);
    if (row.kids) return flip(row.path);
    await navigator.clipboard.writeText(row.path);
    setCopied(row.path);
  }
  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const row = rows[i];
    const to = (n: number) => { e.preventDefault(); (tree.current!.children[Math.max(0, Math.min(rows.length - 1, n))] as HTMLElement).focus(); };
    if (e.key === "ArrowDown") to(i + 1);
    else if (e.key === "ArrowUp") to(i - 1);
    else if (e.key === "Home") to(0);
    else if (e.key === "End") to(rows.length - 1);
    else if (e.key === "ArrowRight" && row.kids) { if (row.open) to(i + 1); else { e.preventDefault(); flip(row.path); } }
    else if (e.key === "ArrowLeft") {
      if (row.open) { e.preventDefault(); flip(row.path); }
      else to(rows.slice(0, i).findLastIndex((r) => r.depth < row.depth));
    }
  }
  function edit() {
    if (draft === null) return setDraft(JSON.stringify(data, null, 2));
    if (error) return;
    onChange!(JSON.parse(draft));
    setFolded(new Set());
    setDraft(null);
  }

  return (
    <div className="uv-json" dir="ltr">
      <style href="uv-json-viewer" precedence="medium">{css}</style>
      <div className="uv-json-bar">
        <input type="search" placeholder="Find a key or value" aria-label="Find a key or value" value={query} disabled={draft !== null} onChange={(e) => setQuery(e.target.value)} />
        {q ? <span role="status">{rows.filter((r) => matches(q, r.key, r.value)).length} found</span> : null}
        <button type="button" disabled={draft !== null} onClick={() => setFolded(new Set(allFolded ? [] : all))}>{allFolded ? "Open all" : "Fold all"}</button>
        {onChange ? <button type="button" aria-pressed={draft !== null} onClick={edit}>{draft === null ? "Edit" : "Done"}</button> : null}
      </div>
      {draft === null ? (
        <div className="uv-json-tree" role="tree" aria-label={label} ref={tree}>
          {rows.map((r, i) => (
            <button
              key={r.path} type="button" className="uv-json-row" role="treeitem" aria-selected={r === active} aria-level={r.depth + 1} aria-expanded={r.kids ? r.open : undefined} tabIndex={r === active ? 0 : -1}
              style={{ "--d": r.depth } as React.CSSProperties} onClick={() => press(r)} onFocus={() => setAt(r.path)} onPointerEnter={() => setAt(r.path)} onKeyDown={(e) => onKeyDown(e, i)}
            >
              <i aria-hidden="true">{r.kids ? "›" : ""}</i><b><Lit text={r.key} q={/^\d+$/.test(r.key) ? "" : q} /></b><Value row={r} q={q} />
            </button>
          ))}
        </div>
      ) : (
        <textarea aria-label={`${label} source`} spellCheck={false} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
      )}
      <div className="uv-json-foot">
        <span data-bad={error ? "" : undefined} role={error ? "alert" : undefined}>{draft === null ? active.path : error || "Valid JSON"}</span>
        <span role="status">{draft !== null ? `${draft.length} characters` : copied === active.path ? "path copied" : kindOf(active.value)}</span>
      </div>
    </div>
  );
}

const sample: Json = {
  station: "Harbour North", online: true, updated: "2027-03-16T08:40:00Z", theme: { sea: "#2a7f9e", alert: "#d9482b" },
  tide: { height_m: 3.42, rising: true, next: [{ kind: "high", at: "11:26", height_m: 4.1 }, { kind: "low", at: "17:49", height_m: 0.6 }] },
  boats: [{ name: "Marigold", berth: 12, crew: ["Ines", "Tariq"], cargo: null }, { name: "Little Auk", berth: 7, crew: ["Bo"], cargo: "Mussels, 40 kg" }],
  notes: [],
};

export default function JsonViewerExample() {
  const [data, setData] = useState(sample);
  return <div style={{ height: 560, maxWidth: 800, borderRadius: 10, overflow: "hidden" }}><JsonViewer data={data} onChange={setData} folded={["$.boats[1]"]} /></div>;
}
