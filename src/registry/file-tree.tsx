"use client";

/**
 * File tree. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FileTree label="Files" files={[{ name: "src", open: true, files: [{ name: "page.tsx", badge: "M" }] }]} onSelect={open} />
 *
 * Folders open with an animated height. Arrow keys move, Right and Left open and close, and typing
 * a letter jumps to the next name that starts with it, as in an editor.
 */
import { useRef, useState } from "react";

const css = `
.uv-tree { margin: 0; padding: 0; list-style: none; font-size: 13px; line-height: 1; }
.uv-tree ul { margin: 0; padding: 0; list-style: none; }
.uv-tree-kids { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .28s cubic-bezier(.2, .8, .2, 1), visibility 0s .28s; }
.uv-tree-kids[data-open] { grid-template-rows: 1fr; visibility: visible; transition-delay: 0s; }
.uv-tree-kids > ul { min-height: 0; overflow: hidden; }
.uv-tree-row { position: relative; box-sizing: border-box; display: flex; align-items: center; gap: 8px; height: 30px; padding-inline: calc(8px + var(--d) * 16px) 8px; border-radius: 8px; white-space: nowrap; cursor: pointer; outline: 0; }
.uv-tree-row:hover { background: color-mix(in srgb, currentColor 5%, transparent); }
.uv-tree-row:focus-visible { box-shadow: inset 0 0 0 2px var(--uv-accent, #2b44c9); }
.uv-tree-row[aria-selected="true"] { background: color-mix(in srgb, var(--uv-accent, #2b44c9) 9%, transparent); color: var(--uv-accent, #2b44c9); }
.uv-tree-row:not([style*="--d: 0"])::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: calc(14px + (var(--d) - 1) * 16px); border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent); }
.uv-tree-row svg { flex: none; width: 16px; height: 16px; }
.uv-tree-row .uv-tree-chev { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.6; opacity: .5; transition: transform .25s cubic-bezier(.2, .8, .2, 1); }
.uv-tree-chev:dir(rtl) { transform: scaleX(-1); }
[aria-expanded="true"] > .uv-tree-chev { transform: rotate(90deg); }
.uv-tree-row > span { overflow: hidden; text-overflow: ellipsis; line-height: 1.4; }
.uv-tree-row > small { margin-inline-start: auto; font-size: 10px; font-weight: 600; color: #8f6a0c; }
.uv-tree-row > small[data-new] { color: #1a7a4a; }
@media (prefers-reduced-motion: reduce) { .uv-tree * { transition: none !important; } }
`;

export type TreeFile = { name: string; /** makes it a folder */ files?: TreeFile[]; /** starts open */ open?: boolean; /** such as "M" for changed or "A" for added */ badge?: string };

const hues: Record<string, string> = { tsx: "#3b82f6", ts: "#2563eb", css: "#a855f7", json: "#eab308", md: "#64748b", svg: "#f97316" };
function Icon({ file }: { file: TreeFile }) {
  if (file.files) return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 4.5c0-.8.7-1.5 1.5-1.5h3.2l1.5 1.5H13c.8 0 1.5.7 1.5 1.5v6c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5z" fill="#f2c94c" /><path d="M1.5 6.5h13v5.5c0 .8-.7 1.5-1.5 1.5H3c-.8 0-1.5-.7-1.5-1.5z" fill="#f7d96c" /></svg>;
  const c = hues[file.name.split(".").pop()!] ?? "#94a3b8";
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 1.5h6l3 3v10h-9z" fill={`${c}22`} stroke={c} /><path d="M9.5 1.5v3h3" fill="none" stroke={c} /></svg>;
}

type Row = { file: TreeFile; path: string; parent: string; depth: number };
const flat = (files: TreeFile[], parent = "", depth = 0): Row[] => files.flatMap((file) => { const path = parent ? `${parent}/${file.name}` : file.name; return [{ file, path, parent, depth }, ...flat(file.files ?? [], path, depth + 1)]; });

export function FileTree({ files, label, selected, onSelect }: { files: TreeFile[]; label: string; /** the path that starts selected, such as "src/page.tsx" */ selected?: string; onSelect?: (path: string) => void }) {
  const all = flat(files);
  const [open, setOpen] = useState(() => new Set(all.filter((r) => r.file.open).map((r) => r.path)));
  const [at, setAt] = useState(selected ?? all[0]?.path);
  const tree = useRef<HTMLUListElement>(null);
  /* a row shows when every folder above it is open */
  const shown = all.filter((r) => r.path.split("/").slice(0, -1).every((_, i, dirs) => open.has(dirs.slice(0, i + 1).join("/"))));
  const entry = shown.some((r) => r.path === at) ? at : shown[0]?.path; /* where Tab lands, even if a closed folder hides the selection */

  function toggle(path: string) {
    const next = new Set(open);
    if (!next.delete(path)) next.add(path);
    setOpen(next);
  }
  function pick(row: Row) {
    setAt(row.path);
    if (row.file.files) toggle(row.path);
    else onSelect?.(row.path);
  }
  function onKeyDown(e: React.KeyboardEvent, row: Row) {
    const i = shown.findIndex((r) => r.path === row.path), isOpen = open.has(row.path);
    const go = (r?: Row) => { if (!r) return; setAt(r.path); tree.current!.querySelector<HTMLElement>(`[data-path="${CSS.escape(r.path)}"]`)?.focus(); };
    const [out, into] = getComputedStyle(e.currentTarget).direction === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
    if (e.key === "ArrowDown") go(shown[i + 1]);
    else if (e.key === "ArrowUp") go(shown[i - 1]);
    else if (e.key === "Home") go(shown[0]);
    else if (e.key === "End") go(shown[shown.length - 1]);
    else if (e.key === into && row.file.files) { if (isOpen) go(shown[i + 1]); else toggle(row.path); }
    else if (e.key === out) { if (isOpen) toggle(row.path); else go(shown.find((r) => r.path === row.parent)); }
    else if (e.key === "Enter" || e.key === " ") pick(row);
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) go([...shown.slice(i + 1), ...shown.slice(0, i)].find((r) => r.file.name.toLowerCase().startsWith(e.key.toLowerCase())));
    else return;
    e.preventDefault();
  }
  const branch = (parent: string) =>
    all.filter((r) => r.parent === parent).map((row) => {
      const { file, path, depth } = row, isOpen = open.has(path);
      return (
        <li key={path} role="none">
          <div
            className="uv-tree-row" role="treeitem" data-path={path} style={{ "--d": depth } as React.CSSProperties} aria-level={depth + 1} aria-selected={path === at} aria-expanded={file.files ? isOpen : undefined}
            tabIndex={path === entry ? 0 : -1} onClick={() => pick(row)} onKeyDown={(e) => onKeyDown(e, row)}
          >
            <svg className="uv-tree-chev" viewBox="0 0 12 12" aria-hidden="true">{file.files ? <path d="m4.5 2.5 3.5 3.5-3.5 3.5" /> : null}</svg>
            <Icon file={file} />
            <span>{file.name}</span>
            {file.badge ? <small data-new={file.badge === "A" || undefined}>{file.badge}</small> : null}
          </div>
          {file.files ? <div className="uv-tree-kids" data-open={isOpen || undefined}><ul role="group">{branch(path)}</ul></div> : null}
        </li>
      );
    });
  return (
    <>
      <style href="uv-file-tree" precedence="medium">{css}</style>
      <ul className="uv-tree" role="tree" aria-label={label} ref={tree}>{branch("")}</ul>
    </>
  );
}

const project: TreeFile[] = [
  {
    name: "src", open: true, files: [
      { name: "app", open: true, files: [{ name: "layout.tsx", badge: "M" }, { name: "page.tsx" }, { name: "globals.css" }] },
      { name: "components", files: [{ name: "Button.tsx" }, { name: "Card.tsx", badge: "A" }, { name: "Dialog.tsx" }] },
      { name: "lib", files: [{ name: "utils.ts" }] },
    ],
  },
  { name: "public", files: [{ name: "favicon.svg" }] },
  { name: "package.json" },
  { name: "README.md", badge: "M" },
];

export default function FileTreeExample() {
  const [file, setFile] = useState("src/app/page.tsx");
  return (
    <div style={{ width: 300, maxWidth: "100%", padding: 10, border: "1px solid #e5e4de", borderRadius: 14, background: "#fff", color: "#1c1c1a", fontFamily: 'ui-sans-serif, system-ui, "Segoe UI", sans-serif' }}>
      <p role="status" dir="ltr" style={{ margin: 0, padding: "4px 8px 10px", color: "#6d6c66", fontSize: 12 }}>{file}</p>
      <FileTree label="Project files" files={project} selected={file} onSelect={setFile} />
    </div>
  );
}
