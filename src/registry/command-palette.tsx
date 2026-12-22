"use client";

/**
 * Command palette. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CommandPalette open={open} onOpenChange={setOpen} groups={[{ name: "Go to", items: [{ label: "Invoices", keys: ["G", "I"], onSelect: go }] }]} />
 *
 * Opens on ⌘K or Ctrl K. Fuzzy matching marks the letters that hit, best first. It is a native
 * modal dialog, so focus stays inside and goes back when it closes.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const css = `
.uv-cmd, .uv-cmd * { box-sizing: border-box; }
.uv-cmd { --_a: var(--uv-accent, #2b59ff); --_soft: #64646f; --_line: #ececf0; --_hi: #f1f1f5; width: min(620px, calc(100vw - 28px)); max-width: none; margin: 64px auto auto; padding: 0; border: 0; border-radius: 16px; overflow: hidden; background: #fff; color: #16161a; font: 14px/1.4 system-ui, "Segoe UI", Roboto, sans-serif; box-shadow: 0 24px 70px -12px #0a0a1e73, 0 0 0 1px #0001; }
.uv-cmd[open] { animation: uv-cmd-in .18s; }
@keyframes uv-cmd-in { from { opacity: 0; transform: scale(.97); } }
.uv-cmd::backdrop { background: #12121a6b; }
.uv-cmd-field { display: flex; align-items: center; gap: 12px; height: 58px; padding: 0 16px; border-bottom: 1px solid var(--_line); }
.uv-cmd-field svg { flex: none; width: 20px; fill: none; stroke: var(--_soft); stroke-width: 2; }
.uv-cmd input { flex: 1; min-width: 0; height: 100%; margin: 0; padding: 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; font-size: 17px; }
.uv-cmd input::placeholder { color: #767682; opacity: 1; }
.uv-cmd kbd { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 22px; padding: 0 6px; border: 1px solid var(--_line); border-radius: 6px; background: var(--_hi); color: var(--_soft); font: 500 12px system-ui, sans-serif; }
.uv-cmd-list { max-height: min(372px, calc(100dvh - 210px)); padding: 6px 8px 8px; overflow-y: auto; }
.uv-cmd-list > div > span { display: block; padding: 10px 10px 6px; color: var(--_soft); font-size: 12px; font-weight: 500; }
.uv-cmd-item { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 10px; border-radius: 9px; font-size: 14.5px; cursor: pointer; scroll-margin: 32px; }
.uv-cmd-item > i { flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--_hi); font-style: normal; }
.uv-cmd-item > i svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.uv-cmd-item small { margin-inline-start: 6px; color: var(--_soft); font-size: 13px; }
.uv-cmd-item > div { display: flex; gap: 4px; margin-inline-start: auto; }
.uv-cmd-item mark { background: none; color: var(--_a); font-weight: 650; }
.uv-cmd-item[aria-selected="true"] { background: var(--_hi); }
.uv-cmd-item[aria-selected="true"] > i { background: var(--_a); color: #fff; }
.uv-cmd-empty { padding: 34px 20px 30px; color: var(--_soft); text-align: center; }
.uv-cmd-empty b { display: block; margin-bottom: 4px; color: #16161a; font-size: 15px; }
.uv-cmd-foot { display: flex; gap: 18px; padding: 10px 16px; border-top: 1px solid var(--_line); color: var(--_soft); font-size: 12.5px; }
@media (prefers-reduced-motion: reduce) { .uv-cmd[open] { animation: none; } }
`;

export type Command = { label: string; note?: string; icon?: ReactNode; keys?: string[]; onSelect: () => void };
export type CommandGroup = { name: string; items: Command[] };

/** Every letter of the query, in order. Runs of letters and the starts of words score higher. */
export function fuzzy(text: string, query: string): { score: number; hits: number[] } | null {
  const t = text.toLowerCase(), hits: number[] = [];
  let from = 0, score = 0;
  for (const c of query.toLowerCase().replace(/\s/g, "")) {
    const i = t.indexOf(c, from);
    if (i < 0) return null;
    score += (i === from && hits.length ? 6 : 1) + (i === 0 || t[i - 1] === " " ? 4 : 0);
    hits.push(i);
    from = i + 1;
  }
  return { score: score - (hits[0] ?? 0) * 0.2, hits };
}

export function CommandPalette({
  groups, open, onOpenChange, placeholder = "Search or jump to…", empty,
}: {
  groups: CommandGroup[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** shown when nothing matches */
  empty?: (query: string) => ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); onOpenChange(!open); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, onOpenChange]);
  useEffect(() => {
    const el = dialog.current!;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);
  return (
    <>
      <style href="uv-command-palette" precedence="medium">{css}</style>
      <dialog ref={dialog} className="uv-cmd" aria-label="Command palette" onCancel={(e) => { e.preventDefault(); onOpenChange(false); }} onClose={(e) => !e.currentTarget.open && onOpenChange(false)} onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}>
        {/* mounted only while open, so it always starts empty */}
        {open ? <Search groups={groups} placeholder={placeholder} empty={empty} close={() => onOpenChange(false)} /> : null}
      </dialog>
    </>
  );
}

function Search({ groups, placeholder, empty, close }: { groups: CommandGroup[]; placeholder: string; empty?: (query: string) => ReactNode; close: () => void }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const q = query.trim();
  const found = groups
    .map((g) => ({ name: g.name, items: g.items.flatMap((item) => { const m = fuzzy(item.label, q); return m ? [{ item, ...m }] : []; }).sort((a, b) => b.score - a.score) }))
    .filter((g) => g.items.length)
    .sort((a, b) => b.items[0].score - a.items[0].score);
  const rows = found.flatMap((g) => g.items);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [at, q]);

  /* closed first, so the command can move the focus or open something of its own */
  const run = (c: Command) => { close(); c.onSelect(); };
  return (
    <div>
      <div className="uv-cmd-field">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg>
        <input
          ref={input} role="combobox" aria-expanded="true" aria-controls={`${id}-list`} aria-autocomplete="list" aria-label={placeholder} aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
          autoComplete="off" spellCheck={false} placeholder={placeholder} value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }}
          onKeyDown={(e) => {
            const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (d) { e.preventDefault(); if (rows.length) setAt((at + d + rows.length) % rows.length); }
            else if (e.key === "Enter" && rows[at]) { e.preventDefault(); run(rows[at].item); }
          }}
        />
        <kbd>esc</kbd>
      </div>
      <div className="uv-cmd-list" id={`${id}-list`} role="listbox" aria-label="Results" ref={list}>
        {found.map((g) => (
          <div key={g.name} role="group" aria-label={g.name}>
            <span aria-hidden="true">{g.name}</span>
            {g.items.map((row) => {
              const i = rows.indexOf(row), { item, hits } = row;
              return (
                <div key={item.label} id={`${id}-${i}`} className="uv-cmd-item" role="option" aria-selected={i === at} onPointerMove={() => i !== at && setAt(i)} onClick={() => run(item)}>
                  {item.icon ? <i aria-hidden="true">{item.icon}</i> : null}
                  <span>{hits.length ? [...item.label].map((c, n) => (hits.includes(n) ? <mark key={n}>{c}</mark> : c)) : item.label}{item.note ? <small>{item.note}</small> : null}</span>
                  {item.keys ? <div>{item.keys.map((k) => <kbd key={k}>{k}</kbd>)}</div> : null}
                </div>
              );
            })}
          </div>
        ))}
        {rows.length ? null : <div className="uv-cmd-empty" role="status">{empty?.(q) ?? <><b>Nothing called “{q}”</b>Try fewer letters.</>}</div>}
      </div>
      <div className="uv-cmd-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span></div>
    </div>
  );
}

const Glyph = ({ d }: { d: string }) => <svg viewBox="0 0 24 24"><path d={d} /></svg>;

export default function CommandPaletteExample() {
  const [open, setOpen] = useState(false);
  const [did, setDid] = useState("Press ⌘K or Ctrl K anywhere");
  const item = (label: string, d: string, keys?: string[]): Command => ({ label, keys, icon: <Glyph d={d} />, onSelect: () => setDid(`Opened ${label}`) });
  const person = (label: string, note: string): Command => ({ label, note, icon: label.split(" ").map((w) => w[0]).join(""), onSelect: () => setDid(`Opened ${label}`) });
  return (
    <div style={{ display: "grid", placeItems: "center", alignContent: "center", gap: 14, minHeight: 300, borderRadius: 16, background: "#ececf0", color: "#16161a", font: "14px/1.4 system-ui, sans-serif" }}>
      <button type="button" onClick={() => setOpen(true)} style={{ padding: "12px 18px", border: 0, borderRadius: 12, background: "#fff", color: "inherit", font: "inherit", fontWeight: 500, cursor: "pointer" }}>Open the palette</button>
      <span role="status">{did}</span>
      <CommandPalette
        open={open} onOpenChange={setOpen}
        groups={[
          { name: "Suggestions", items: [item("Create invoice", "M12 5v14M5 12h14", ["⌘", "I"]), item("Export this view as CSV", "M12 4v11M7 10l5 5 5-5M5 20h14", ["⌘", "E"])] },
          { name: "Go to", items: [item("Dashboard", "M4 11 12 4l8 7v9h-5v-6H9v6H4z", ["G", "D"]), item("Invoices", "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5", ["G", "I"]), item("Reports", "M4 20V10M10 20V4M16 20v-7M22 20H2", ["G", "R"])] },
          { name: "People", items: [person("Leila Haddad", "Finance"), person("Omar Saleh", "Engineering"), person("Ines Duarte", "Design")] },
        ]}
      />
    </div>
  );
}
