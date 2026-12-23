"use client";

/**
 * Permissions matrix. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PermissionsMatrix roles={roles} actions={actions} areas={areas} value={granted} onSave={(next, changes) => api.save(changes)} />
 *
 * `value` holds what each role may do, as "row:action". Edits stay in here until they are reviewed and
 * `onSave` resolves; update `value` before it does. If it rejects, the message is shown and no edit is lost.
 * Actions can need others (Delete needs Edit): those follow along, and a note says why. The table is one
 * tab stop: arrow keys, Home and End move, Space or Enter toggles, Ctrl Z takes the last step back.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const css = `
.uv-pmat, .uv-pmat * { box-sizing: border-box; }
.uv-pmat { --_a: var(--uv-accent, #24573d); --_on: var(--uv-on, #fff); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #1c1d1a); --_soft: #5e6058; --_line: #e3e1d8; --_edge: #cfcdc2; --_side: #f6f5f0; --_warn: #9a5400; --_tint: #fbf1dc; container-type: inline-size; overflow: clip; border: 1px solid var(--_line); border-radius: var(--uv-radius, 12px); background: var(--_bg); color: var(--_ink); font-size: 13px; line-height: 1.4; font-variant-numeric: tabular-nums; }
.uv-pmat button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-pmat :is(h2, h3, p, ul) { margin: 0; padding: 0; list-style: none; }
.uv-pmat :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; border-radius: 3px; }
.uv-pmat-in { display: grid; grid-template-columns: 200px minmax(0, 1fr); }
.uv-pmat-side { padding: 14px 8px; border-inline-end: 1px solid var(--_line); background: var(--_side); }
.uv-pmat-side h2 { padding: 0 8px 8px; color: var(--_soft); font-size: 12px; font-weight: 600; }
.uv-pmat .uv-pmat-role { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 36px; padding: 0 8px; border-radius: 6px; text-align: start; }
.uv-pmat-role:hover { background: #1c1d1a0b; }
.uv-pmat .uv-pmat-role[aria-current] { background: var(--_bg); box-shadow: 0 0 0 1px var(--_line); font-weight: 600; }
.uv-pmat-role > span { flex: 1; }
.uv-pmat-role small { color: var(--_soft); font-size: 12px; font-weight: 400; }
.uv-pmat-role em { color: #8a4b00; font-size: 12px; font-style: normal; font-weight: 600; }
.uv-pmat-role em::before { content: ""; display: inline-block; margin-inline-end: 3px; border: solid transparent; border-width: 6px 0 0 6px; border-top-color: var(--_warn); vertical-align: 1px; }
.uv-pmat svg { flex: none; width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.uv-pmat-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px 24px; padding: 16px 24px 14px; }
.uv-pmat-head > div { flex: 1 1 260px; min-width: 0; }
.uv-pmat-head h2 { font-size: 20px; line-height: 28px; font-weight: 600; }
.uv-pmat-head p { color: var(--_soft); }
.uv-pmat-head input { flex: 0 1 240px; min-width: 0; height: 36px; margin: 0; padding: 0 10px; border: 1px solid #8d8f84; border-radius: 6px; background: var(--_bg); color: inherit; font: inherit; }
.uv-pmat-head input::placeholder { color: var(--_soft); opacity: 1; }
.uv-pmat table { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
.uv-pmat :is(th, td) { height: 36px; padding: 0; border-bottom: 1px solid #efeee7; font-weight: 400; text-align: start; overflow-wrap: anywhere; }
.uv-pmat thead :is(th, td) { position: sticky; top: 0; z-index: 2; height: 58px; border-top: 1px solid var(--_line); border-bottom-color: var(--_edge); background: var(--_bg); color: var(--_soft); font-size: 12px; }
.uv-pmat thead td { padding-inline-start: 24px; }
.uv-pmat thead th { width: 76px; color: var(--_ink); font-weight: 500; }
.uv-pmat label { display: flex; align-items: center; gap: 12px; min-height: 36px; padding-inline-start: 24px; cursor: pointer; }
.uv-pmat thead label { flex-direction: column; justify-content: center; gap: 6px; padding: 0; }
.uv-pmat-cell { position: relative; }
.uv-pmat-cell label { justify-content: center; padding: 0; }
.uv-pmat label small { color: var(--_soft); font-size: inherit; }
.uv-pmat-area > * { background: #fbfaf7; }
.uv-pmat .uv-pmat-area th { border-bottom-color: var(--_line); font-weight: 600; }
.uv-pmat .uv-pmat-area td { border-bottom-color: var(--_line); color: var(--_soft); font-size: 11px; text-align: center; }
.uv-pmat .uv-pmat-na { color: #8b8d82; text-align: center; }
.uv-pmat-row:hover > * { background: #f7f7f2; }
.uv-pmat .uv-pmat-cell[data-changed] { background: var(--_tint); }
.uv-pmat-cell[data-changed]::after { content: ""; position: absolute; top: 0; left: 0; border: solid transparent; border-width: 7px 7px 0 0; border-top-color: var(--_warn); pointer-events: none; }
.uv-pmat-cell[data-flash]::before { content: ""; position: absolute; inset: 3px; border-radius: 5px; box-shadow: 0 0 0 2px var(--_warn); pointer-events: none; animation: uv-pmat-flash 1.4s ease-out both; }
.uv-pmat-box { appearance: none; flex: none; width: 17px; height: 17px; margin: 0; border: 1.5px solid #7d7f74; border-radius: 3px; background: var(--_bg); color: var(--_on); cursor: inherit; }
.uv-pmat-box:is(:checked, :indeterminate) { border-color: var(--_a); background: var(--_a); }
.uv-pmat-box::before { content: ""; display: none; width: 8px; height: 4px; margin: 3.5px 0 0 3px; border: solid; border-width: 0 0 2px 2px; transform: rotate(-45deg); }
.uv-pmat-box:checked::before { display: block; }
.uv-pmat-box:indeterminate { background: #dfe6dc; color: var(--_a); }
.uv-pmat-box:indeterminate::before { display: block; margin-top: 6px; border-left-width: 0; height: 2px; transform: none; }
.uv-pmat-box[aria-disabled] { border-color: #d3d2c8; background: #e9e8e0; color: var(--_soft); }
.uv-pmat label:has([aria-disabled]) { cursor: not-allowed; }
.uv-pmat-none { padding: 32px 24px; color: var(--_soft); }
.uv-pmat .uv-pmat-none button, .uv-pmat .uv-pmat-bar p button { min-height: 28px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.uv-pmat-bar { position: sticky; bottom: 0; z-index: 3; display: flex; align-items: center; gap: 8px; min-height: 56px; padding-block: 8px; padding-inline: 24px 12px; border-top: 1px solid var(--_line); background: var(--_bg); }
.uv-pmat-bar p { flex: 1; min-width: 0; color: var(--_soft); }
.uv-pmat-bar b { margin-inline-end: 10px; font-size: 14px; font-weight: 600; white-space: nowrap; }
.uv-pmat-bar[data-dirty] { background: var(--_ink); color: #fff; }
.uv-pmat-bar[data-dirty] p { color: #bdbeb5; }
.uv-pmat-bar[data-dirty] b { color: #fff; }
.uv-pmat-bar[data-dirty] :focus-visible, .uv-pmat-note :focus-visible { outline-color: #fff; }
.uv-pmat .uv-pmat-btn { min-height: 36px; padding: 0 14px; border-radius: 6px; font-weight: 500; white-space: nowrap; }
.uv-pmat .uv-pmat-btn:hover { background: #8d8f8433; }
.uv-pmat .uv-pmat-btn[data-main] { background: var(--_a); color: var(--_on); }
.uv-pmat .uv-pmat-bar .uv-pmat-btn[data-main] { background: #fff; color: #1c1d1a; }
.uv-pmat .uv-pmat-btn:disabled { opacity: .5; cursor: default; }
.uv-pmat-note { position: fixed; inset: auto; width: max-content; max-width: min(380px, calc(100vw - 16px)); margin: 0; padding: 8px 12px; border: 0; border-radius: 6px; background: var(--_ink); color: #fff; font-size: 12px; box-shadow: 0 4px 16px #1c1d1a2e; }
.uv-pmat .uv-pmat-note button { min-height: 24px; margin-inline-start: 10px; font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
.uv-pmat-dialog { width: min(540px, calc(100vw - 32px)); max-width: none; max-height: calc(100dvh - 32px); margin: auto; padding: 0; border: 0; border-radius: 12px; background: var(--_bg); color: var(--_ink); box-shadow: 0 16px 40px #1c1d1a2e; }
.uv-pmat-dialog[open] { display: flex; flex-direction: column; animation: uv-pmat-in .2s; }
.uv-pmat-dialog::backdrop { background: #1c1d1a52; }
.uv-pmat-dialog h2 { padding: 18px 20px 12px; font-size: 16px; font-weight: 600; }
.uv-pmat-list { flex: 1; min-height: 0; padding: 0 20px 12px; overflow-y: auto; }
.uv-pmat-list h3 { padding: 12px 0 6px; border-top: 1px solid var(--_line); font-size: 13px; font-weight: 600; }
.uv-pmat-list li { display: flex; align-items: center; gap: 10px; min-height: 32px; }
.uv-pmat-list li > b { width: 12px; color: #a8321f; }
.uv-pmat-list li[data-on] > b { color: var(--_a); }
.uv-pmat-list li > span { flex: 1; min-width: 0; }
.uv-pmat-list small { color: var(--_soft); font-size: inherit; }
.uv-pmat .uv-pmat-list button { min-height: 28px; padding: 0 8px; border-radius: 5px; color: var(--_soft); text-decoration: underline; text-underline-offset: 3px; }
.uv-pmat-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--_line); }
.uv-pmat-foot p { flex: 1 1 100%; color: #a8321f; }
.uv-pmat-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes uv-pmat-flash { 0%, 60% { opacity: 1; } to { opacity: 0; } }
@keyframes uv-pmat-in { from { opacity: 0; transform: translateY(8px); } }
@container (max-width: 860px) { .uv-pmat-row label small { display: none; } .uv-pmat thead th { width: 60px; } }
@container (max-width: 640px) { .uv-pmat-in { grid-template-columns: minmax(0, 1fr); } .uv-pmat-side { padding: 12px 8px; border: 0; border-bottom: 1px solid var(--_line); } .uv-pmat-side ul { display: flex; flex-wrap: wrap; gap: 4px; } .uv-pmat .uv-pmat-role { min-height: 40px; } .uv-pmat-head { padding: 14px 12px; } .uv-pmat-head input { flex: 1 1 100%; height: 44px; } .uv-pmat :is(tbody th, tbody td, tbody label) { height: 44px; } .uv-pmat label, .uv-pmat thead td { gap: 8px; padding-inline-start: 12px; } .uv-pmat thead th { width: 44px; font-size: 11px; } .uv-pmat-bar { padding-inline: 12px 8px; } .uv-pmat-bar b { display: block; } .uv-pmat .uv-pmat-bar .uv-pmat-btn { min-height: 44px; } }
@container (max-width: 360px) { .uv-pmat thead th { width: 38px; font-size: 10.5px; } .uv-pmat label, .uv-pmat thead td { gap: 6px; padding-inline-start: 7px; } .uv-pmat-cell label, .uv-pmat thead label { padding: 0; } .uv-pmat tbody th { font-size: 12px; line-height: 1.25; } }
@media (prefers-reduced-motion: reduce) { .uv-pmat-dialog[open], .uv-pmat-cell[data-flash]::before { animation: none; } }
`;

export type Role = { id: string; name: string; note?: string; members?: number; /** can be looked at, not changed; say why in `note` */ locked?: boolean };
/** `needs` lists what must be on too: { id: "delete", label: "Delete", needs: ["edit"] } */
export type Action = { id: string; label: string; needs?: string[] };
/** `id` is unique across all areas; `without` lists the actions that make no sense here */
export type Row = { id: string; name: string; note?: string; without?: string[] };
export type Area = { id: string; name: string; rows: Row[] };
/** role id to "row:action" keys */
export type Granted = Record<string, string[]>;
export type RoleChange = { role: string; added: string[]; removed: string[] };

const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";
const and = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function PermissionsMatrix({ roles, actions, areas, value, onSave, startRole }: {
  roles: Role[];
  actions: Action[];
  areas: Area[];
  value: Granted;
  /** `next` is the whole new value, `changes` only what differs */
  onSave: (next: Granted, changes: RoleChange[]) => Promise<unknown>;
  startRole?: string;
}) {
  const id = useId();
  const table = useRef<HTMLTableElement>(null), dialog = useRef<HTMLDialogElement>(null), noteEl = useRef<HTMLDivElement>(null), anchor = useRef<HTMLElement>(null);
  const [roleId, setRoleId] = useState(startRole ?? roles[0].id);
  const [draft, setDraft] = useState<Granted>({});
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(""); /* the checkbox that Tab lands on */
  const [back, setBack] = useState<Granted | null>(null);
  const [note, setNote] = useState<{ text: string; cells: string[] } | null>(null);
  const [state, setState] = useState<"" | "saving" | "saved" | "discarded">("");
  const [error, setError] = useState("");

  const role = roles.find((r) => r.id === roleId) ?? roles[0];
  const rows = areas.flatMap((a) => a.rows);
  const cellsOf = (row: Row) => actions.filter((a) => !row.without?.includes(a.id)).map((a) => `${row.id}:${a.id}`);
  const every = rows.flatMap(cellsOf);
  const granted = (r: string) => draft[r] ?? value[r] ?? [];
  const on = new Set(granted(role.id)), saved = new Set(value[role.id]);
  const changes = roles.map((r): RoleChange => {
    const now = granted(r.id), was = value[r.id] ?? [];
    return { role: r.id, added: every.filter((k) => now.includes(k) && !was.includes(k)), removed: every.filter((k) => !now.includes(k) && was.includes(k)) };
  }).filter((c) => c.added.length + c.removed.length);
  const size = (c?: RoleChange) => (c ? c.added.length + c.removed.length : 0);
  const total = changes.reduce((n, c) => n + size(c), 0);

  const q = query.trim().toLowerCase();
  const shown = areas.map((a) => ({ ...a, rows: a.rows.filter((r) => `${r.name} ${r.note ?? ""} ${a.name}`.toLowerCase().includes(q)) })).filter((a) => a.rows.length);
  const inColumn = (a: Action) => shown.flatMap((s) => s.rows).filter((r) => !r.without?.includes(a.id)).map((r) => `${r.id}:${a.id}`);
  /* the checkboxes line by line, for the arrow keys */
  const lines: (string | null)[][] = [[null, ...actions.map((a) => (inColumn(a).length ? `*:${a.id}` : null))], ...shown.flatMap((a) => [[`${a.id}/*`], ...a.rows.map((r) => [`${r.id}:*`, ...actions.map((x) => (r.without?.includes(x.id) ? null : `${r.id}:${x.id}`))])])];
  const entry = lines.some((l) => l.includes(at)) ? at : lines.flat().find((k) => k && every.includes(k));

  /* everything an action needs, and what those need in turn */
  const needs = (a: string): string[] => (actions.find((x) => x.id === a)?.needs ?? []).flatMap((n) => [n, ...needs(n)]);
  function toggled(from: string[], keys: string[], turnOn: boolean) {
    const next = new Set(from);
    for (const key of keys) {
      const row = key.slice(0, key.lastIndexOf(":")), action = key.slice(row.length + 1);
      const also = turnOn ? needs(action) : actions.map((a) => a.id).filter((a) => needs(a).includes(action));
      for (const k of [key, ...also.map((a) => `${row}:${a}`)]) if (turnOn && every.includes(k)) next.add(k); else next.delete(k);
    }
    return [...next];
  }
  function change(keys: string[], cause: string | null, el: HTMLElement) {
    if (role.locked) return;
    const turnOn = !keys.every((k) => on.has(k)), next = toggled([...on], keys, turnOn);
    const extra = every.filter((k) => !keys.includes(k) && on.has(k) !== next.includes(k));
    setBack(draft);
    setDraft({ ...draft, [role.id]: next });
    setState("");
    anchor.current = el;
    const names = actions.filter((a) => extra.some((k) => k.endsWith(`:${a.id}`))).map((a) => a.label), lots = new Set(extra.map((k) => k.slice(0, k.lastIndexOf(":")))).size;
    setNote(cause && extra.length ? { cells: extra, text: `${and(names)} turned ${turnOn ? "on" : "off"}${lots > 1 ? ` in ${lots} rows` : ""}. ${turnOn ? `${cause} needs ${names.length > 1 ? "them" : "it"}` : `${names.length > 1 ? "They need" : "It needs"} ${cause}`}.` } : null);
  }
  function undo() {
    if (!back) return;
    setDraft(back);
    setBack(null);
    setNote(null);
    setState("");
  }
  const toTable = () => table.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  function discard() { setBack(draft); setDraft({}); setNote(null); setState("discarded"); toTable(); }
  async function save() {
    setState("saving");
    setError("");
    try {
      await onSave({ ...value, ...draft }, changes);
      setDraft({});
      setBack(null);
      setState("saved");
      dialog.current?.close();
      toTable();
    } catch (e) { setError(reason(e)); setState(""); }
  }

  useEffect(() => {
    const el = noteEl.current!, by = anchor.current;
    if (!note || !by) return;
    el.showPopover();
    const r = by.getBoundingClientRect(), above = r.top - el.offsetHeight - 10;
    el.style.left = `${Math.max(8, Math.min(document.documentElement.clientWidth - el.offsetWidth - 8, r.left + r.width / 2 - el.offsetWidth / 2))}px`;
    el.style.top = `${above < 8 ? r.bottom + 10 : above}px`;
    const hide = () => setNote(null), t = setTimeout(hide, 7000);
    addEventListener("scroll", hide, { capture: true, passive: true });
    return () => { clearTimeout(t); removeEventListener("scroll", hide, { capture: true }); if (el.isConnected) el.hidePopover(); };
  }, [note]);

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const el = e.target as HTMLElement, key = el.dataset.k;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && back) { e.preventDefault(); return undo(); }
    if (e.key === "Escape" && note) return setNote(null);
    if (!key) return;
    if (e.key === "Enter") { e.preventDefault(); return el.click(); }
    const y = lines.findIndex((l) => l.includes(key)), x = lines[y].indexOf(key), flip = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const line = lines[y].filter(Boolean), column = lines.map((l) => l[x]), all = lines.flat().filter(Boolean), far = e.ctrlKey || e.metaKey;
    const side = { ArrowRight: flip, ArrowLeft: -flip }[e.key];
    const next = side ? line[line.indexOf(key) + side] : e.key === "ArrowDown" ? column.slice(y + 1).find(Boolean) : e.key === "ArrowUp" ? column.slice(0, y).findLast(Boolean) : e.key === "Home" ? (far ? all : line)[0] : e.key === "End" ? (far ? all : line).at(-1) : undefined;
    if (next === undefined && !side && !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    if (next) [...table.current!.querySelectorAll<HTMLElement>("[data-k]")].find((b) => b.dataset.k === next)?.focus();
  }

  /* one checkbox: a single cell, or the summary of many */
  const box = (k: string, label: string, keys: string[], cause: string | null) => {
    const n = keys.filter((c) => on.has(c)).length;
    return <input type="checkbox" className="uv-pmat-box" data-k={k} aria-label={label} aria-disabled={role.locked || undefined} tabIndex={k === entry ? 0 : -1} checked={n === keys.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < keys.length; }} onFocus={() => setAt(k)} onChange={(e) => change(keys, cause, e.currentTarget)} />;
  };
  const title = (r: string) => roles.find((x) => x.id === r)?.name;
  return (
    <div className="uv-pmat">
      <style href="uv-permissions-matrix" precedence="medium">{css}</style>
      <div className="uv-pmat-in">
        <nav className="uv-pmat-side" aria-labelledby={`${id}-roles`}>
          <h2 id={`${id}-roles`}>Roles</h2>
          <ul>
            {roles.map((r) => {
              const n = size(changes.find((c) => c.role === r.id));
              return (
                <li key={r.id}>
                  <button type="button" className="uv-pmat-role" aria-current={r === role || undefined} onClick={() => { setRoleId(r.id); setNote(null); }}>
                    <span>{r.name}</span>
                    {r.locked ? <svg viewBox="0 0 24 24" role="img" aria-label="Locked"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" /></svg> : null}
                    {n ? <em>{n}<span className="uv-pmat-vh"> unsaved</span></em> : null}
                    {r.members === undefined ? null : <small>{r.members}<span className="uv-pmat-vh"> members</span></small>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div>
          <div className="uv-pmat-head">
            <div><h2 id={`${id}-name`}>{role.name}</h2>{role.note ? <p>{role.note}</p> : null}</div>
            <input type="search" aria-label="Search permissions" placeholder="Search permissions" value={query} onChange={(e) => { setQuery(e.target.value); setNote(null); }} onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); toTable(); } }} />
          </div>
          {shown.length ? (
            <table ref={table} role="grid" aria-labelledby={`${id}-name`} aria-readonly={role.locked || undefined} onKeyDown={onKeyDown}>
              <thead><tr><td>Permission</td>{actions.map((a) => <th key={a.id} scope="col"><label>{a.label}{inColumn(a).length ? box(`*:${a.id}`, `${a.label}, every permission shown`, inColumn(a), a.label) : null}</label></th>)}</tr></thead>
              {shown.map((a) => (
                <tbody key={a.id}>
                  <tr className="uv-pmat-area">
                    <th scope="rowgroup"><label>{box(`${a.id}/*`, `${a.name}, all permissions`, a.rows.flatMap(cellsOf), null)}{a.name}</label></th>
                    {actions.map((x) => { const keys = a.rows.flatMap(cellsOf).filter((k) => k.endsWith(`:${x.id}`)); return <td key={x.id}>{keys.length ? `${keys.filter((k) => on.has(k)).length}/${keys.length}` : ""}</td>; })}
                  </tr>
                  {a.rows.map((r) => (
                    <tr key={r.id} className="uv-pmat-row">
                      <th scope="row"><label>{box(`${r.id}:*`, `${r.name}, all actions`, cellsOf(r), null)}<span>{r.name}{r.note ? <small>&ensp;{r.note}</small> : null}</span></label></th>
                      {actions.map((x) => {
                        const k = `${r.id}:${x.id}`, changed = on.has(k) !== saved.has(k);
                        return r.without?.includes(x.id) ? <td key={x.id} className="uv-pmat-na" title={`${x.label} does not apply here`}>–</td> : <td key={x.id} className="uv-pmat-cell" data-changed={changed || undefined} data-flash={note?.cells.includes(k) || undefined}><label>{box(k, `${r.name}: ${x.label}${changed ? ", unsaved" : ""}`, [k], x.label)}</label></td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          ) : <div className="uv-pmat-none"><p role="status">No permission matches “{query.trim()}”.</p><button type="button" onClick={(e) => { e.currentTarget.closest(".uv-pmat")?.querySelector("input")?.focus(); setQuery(""); }}>Clear search</button></div>}
          <div className="uv-pmat-bar" data-dirty={total > 0 || undefined}>
            {total ? (
              <>
                <p><b>{plural(total, "change")}</b>{changes.map((c) => `${title(c.role)} ${[c.added.length ? `+${c.added.length}` : "", c.removed.length ? `−${c.removed.length}` : ""].join(" ").trim()}`).join(", ")}</p>
                <button type="button" className="uv-pmat-btn" onClick={discard}>Discard</button>
                <button type="button" className="uv-pmat-btn" data-main onClick={() => { setNote(null); setError(""); dialog.current?.showModal(); }}>Review</button>
              </>
            ) : <p role="status">{state === "saved" ? "All changes saved" : state === "discarded" ? <>Changes discarded. <button type="button" onClick={() => { undo(); toTable(); }}>Undo</button></> : "No unsaved changes"}</p>}
          </div>
        </div>
      </div>
      <span className="uv-pmat-vh" role="status">{note ? `${note.text} Undo with Control Z.` : ""}</span>
      <div ref={noteEl} popover="manual" className="uv-pmat-note">{note?.text}<button type="button" onClick={() => { undo(); anchor.current?.focus(); }}>Undo</button></div>
      <dialog ref={dialog} className="uv-pmat-dialog" aria-labelledby={`${id}-review`} onCancel={(e) => state === "saving" && e.preventDefault()}>
        <h2 id={`${id}-review`}>Review changes</h2>
        <div className="uv-pmat-list">
          {changes.map((c) => (
            <section key={c.role} aria-label={title(c.role)}>
              <h3>{title(c.role)}</h3>
              <ul>
                {every.filter((k) => c.added.includes(k) || c.removed.includes(k)).map((k) => {
                  const plus = c.added.includes(k), row = rows.find((r) => k.startsWith(`${r.id}:`))!, action = actions.find((a) => k === `${row.id}:${a.id}`)!;
                  return <li key={k} data-on={plus || undefined}><b aria-label={plus ? "Added" : "Removed"} role="img">{plus ? "+" : "−"}</b><span>{action.label} <small>{row.name}</small></span><button type="button" disabled={state === "saving"} aria-label={`Undo ${action.label}, ${row.name}`} onClick={(e) => { e.currentTarget.closest("dialog")?.querySelector<HTMLElement>("[data-cancel]")?.focus(); setDraft({ ...draft, [c.role]: toggled(granted(c.role), [k], !plus) }); }}>Undo</button></li>;
                })}
              </ul>
            </section>
          ))}
          {total ? null : <p>Nothing left to save.</p>}
        </div>
        <div className="uv-pmat-foot">
          {error ? <p role="alert">{error}</p> : null}
          <button type="button" className="uv-pmat-btn" data-cancel disabled={state === "saving"} onClick={() => dialog.current?.close()}>Keep editing</button>
          <button type="button" className="uv-pmat-btn" data-main disabled={!total || state === "saving"} onClick={save}><span aria-live="polite">{state === "saving" ? "Saving…" : `Save ${plural(total, "change")}`}</span></button>
        </div>
      </dialog>
    </div>
  );
}

/* an invented product with invented roles */
const actions: Action[] = [{ id: "view", label: "View" }, { id: "create", label: "Create", needs: ["view"] }, { id: "edit", label: "Edit", needs: ["view"] }, { id: "delete", label: "Delete", needs: ["edit"] }, { id: "export", label: "Export", needs: ["view"] }];
const areas: Area[] = [
  { id: "projects", name: "Projects", rows: [{ id: "boards", name: "Boards", note: "Project boards and the cards on them" }, { id: "milestones", name: "Milestones", note: "Dates, owners and sign-off" }, { id: "templates", name: "Templates", note: "Starting points for new projects", without: ["export"] }] },
  { id: "data", name: "Data", rows: [{ id: "datasets", name: "Datasets", note: "Tables synced into the warehouse" }, { id: "queries", name: "Saved queries", note: "Shared queries and their schedules" }] },
  { id: "billing", name: "Billing", rows: [{ id: "invoices", name: "Invoices", note: "Past and upcoming invoices", without: ["create", "delete"] }, { id: "methods", name: "Payment methods", note: "Cards and bank mandates on file", without: ["export"] }] },
];
const all = areas.flatMap((a) => a.rows).flatMap((r) => actions.filter((a) => !r.without?.includes(a.id)).map((a) => `${r.id}:${a.id}`));

export default function PermissionsMatrixExample() {
  const [granted, setGranted] = useState<Granted>({ owner: all, admin: all.filter((k) => k !== "methods:delete"), analyst: ["boards:view", "boards:export", "milestones:view", "templates:view", "datasets:view", "queries:view", "queries:create", "queries:edit", "invoices:view"], guest: ["boards:view", "milestones:view"] });
  return (
    <div style={{ fontFamily: 'system-ui, "Segoe UI", Roboto, sans-serif' }}>
      <PermissionsMatrix
        actions={actions} areas={areas} value={granted} startRole="analyst"
        roles={[
          { id: "owner", name: "Owner", members: 2, locked: true, note: "Locked. Every permission stays on, so someone can always recover the workspace." },
          { id: "admin", name: "Admin", members: 5, note: "Runs the workspace day to day. Can’t remove a payment method." },
          { id: "analyst", name: "Analyst", members: 14, note: "Reads across the workspace and exports what they read." },
          { id: "guest", name: "Guest", members: 27, note: "Invited to look at specific boards." },
        ]}
        /* stands in for your server: it refuses to let guests delete, to show what happens */
        onSave={async (next) => { await new Promise((r) => setTimeout(r, 600)); if (next.guest.some((k) => k.endsWith(":delete"))) throw new Error("Guests can’t be given Delete. Take it out and save again."); setGranted(next); }}
      />
    </div>
  );
}
