"use client";

/**
 * Working spreadsheet. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   const [sheet, setSheet] = useState<Sheet>({ cells: { A1: "8", B1: "12.5", C1: "=A1*B1" }, bold: [] });
 *   <MiniSheet title="Budget" value={sheet} onChange={setSheet} />
 *
 * Formulas are read by a small parser, never run as code: + - * / ^, brackets, comparisons, "text", cells, $fixed cells,
 * ranges, and SUM AVG MIN MAX COUNT ROUND IF. Mistakes show as #LOOP, #DIV/0, #REF, #NAME, #VALUE, #NUM or #ERROR.
 * Arrows move, Shift selects, Enter or F2 edits, Ctrl D fills down. Copy takes results, not formulas.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const css = `
.uv-msht, .uv-msht * { box-sizing: border-box; }
.uv-msht { --_a: var(--uv-accent, #d2541b); --_ink: var(--uv-ink, #12291f); --_bg: var(--uv-surface, #f4f7ec); --_head: color-mix(in srgb, #2f7a35 13%, var(--_bg)); --_on: #0f3d2e; --_soft: #4a5d51; --_edge: #8ba08f; --_line: #cad6c2; container-type: inline-size; display: flex; flex-direction: column; max-height: 100%; overflow: hidden; border-radius: var(--uv-radius, 6px); background: var(--_bg); color: var(--_ink); font-size: 14px; line-height: 1.2; }
.uv-msht button, .uv-msht input { margin: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }
.uv-msht :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-msht-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 14px; }
.uv-msht h2 { margin: 0; font-size: 21px; font-weight: 700; letter-spacing: -.03em; }
.uv-msht-top div { display: flex; gap: 6px; margin-inline-start: auto; }
.uv-msht-top button { min-width: 34px; height: 34px; padding: 0 10px; border: 1px solid var(--_edge); border-radius: 4px; cursor: pointer; }
.uv-msht-top button:hover, .uv-msht-top button[aria-pressed="true"] { background: var(--_head); }
.uv-msht-top button[aria-disabled="true"] { opacity: .45; background: none; cursor: default; }
.uv-msht-fx { display: flex; flex: none; height: 38px; border-block: 1px solid var(--_edge); background: #fff; }
.uv-msht-fx output { display: grid; flex: none; place-items: center; width: 62px; border-inline-end: 1px solid var(--_line); font-weight: 700; }
.uv-msht-fx input { flex: 1; min-width: 0; padding: 0 12px; }
.uv-msht-fx input:focus-visible { outline-offset: -2px; }
.uv-msht-wrap { isolation: isolate; min-height: 0; overflow: auto; scroll-padding: 30px 6px 6px; scroll-padding-inline-start: 42px; }
.uv-msht table { min-width: 100%; border-collapse: separate; border-spacing: 0; -webkit-user-select: none; user-select: none; touch-action: manipulation; }
.uv-msht th, .uv-msht-corner { position: sticky; z-index: 2; padding: 0; border: 0 solid #b4c4ae; border-block-end-width: 1px; border-inline-end-width: 1px; background: var(--_head); color: var(--_soft); font-weight: 400; text-align: center; }
.uv-msht thead :is(th, td) { top: 0; height: 27px; }
.uv-msht tbody th, .uv-msht-corner { inset-inline-start: 0; width: 38px; min-width: 38px; }
.uv-msht-corner { z-index: 3; }
.uv-msht th[data-on] { background: var(--_on); color: #fff; }
.uv-msht-cell { position: relative; height: 37px; min-width: 94px; max-width: 320px; padding: 0 9px; border: 0 solid var(--_line); border-block-end-width: 1px; border-inline-end-width: 1px; background: #fff; text-align: start; white-space: nowrap; cursor: cell; }
.uv-msht th + .uv-msht-cell { min-width: 168px; }
.uv-msht-cell bdi { display: block; overflow: hidden; text-overflow: ellipsis; }
.uv-msht-cell[data-kind~="number"] { text-align: end; }
.uv-msht-cell[data-kind~="formula"] { color: #0f5a40; }
.uv-msht-cell[data-kind~="error"] { color: #b3260e; }
.uv-msht-cell[data-bold] { font-weight: 700; }
.uv-msht-cell[aria-selected="true"] { background: color-mix(in srgb, var(--_a) 17%, #fff); }
.uv-msht-cell[data-ref] { box-shadow: inset 0 0 0 2px #2f7de0; }
.uv-msht .uv-msht-cell[data-at] { background: #fff; box-shadow: inset 0 0 0 2px var(--_a); outline: 0; }
.uv-msht-cell[data-at]:focus-visible { box-shadow: inset 0 0 0 3px var(--_a); }
.uv-msht-cell i { position: absolute; inset-inline-end: -5px; bottom: -5px; z-index: 1; width: 11px; height: 11px; border: 1px solid #fff; background: var(--_a); cursor: crosshair; touch-action: none; }
.uv-msht-cell i::after { content: ""; position: absolute; inset: -7px; }
.uv-msht-cell input { position: absolute; inset: 0; width: 100%; padding: 0 9px; background: #fff; font-weight: 400; -webkit-user-select: text; user-select: text; }
.uv-msht-cell input:focus-visible { outline-offset: -2px; }
.uv-msht-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 12px; padding: 9px 14px; border-top: 1px solid var(--_edge); color: var(--_soft); }
@container (max-width: 500px) { .uv-msht-cell { min-width: 78px; } .uv-msht th + .uv-msht-cell { min-width: 122px; } }
`;

export type Sheet = { /** what was typed, by cell name: { A1: "8", B1: "=A1*2" } */ cells: Record<string, string>; bold: string[] };
type Plain = number | string | boolean;
export type Value = Plain | { error: string };

const nameOf = (x: number, y: number) => String.fromCharCode(65 + x) + (y + 1);
const spot = (key: string): [number, number] => [key.charCodeAt(0) - 65, Number(key.slice(1)) - 1];
/** every cell of the box between two corners, row by row */
function box(a: string, b: string) {
  const [ax, ay] = spot(a), [bx, by] = spot(b), rows: string[][] = [];
  for (let y = Math.min(ay, by); y <= Math.max(ay, by); y++) rows.push(Array.from({ length: Math.abs(ax - bx) + 1 }, (_, i) => nameOf(Math.min(ax, bx) + i, y)));
  return rows;
}

/* ---- formulas ---- */

class Fault extends Error {}
const fail = (code: string): never => { throw new Fault(code); };
type Arg = () => Plain | Plain[];
const one = (v: Plain | Plain[] | undefined): Plain => (v === undefined ? fail("#ERROR") : Array.isArray(v) ? fail("#VALUE") : v);
const num = (v: Plain | Plain[] | undefined) => { const n = one(v); return n === "" ? 0 : typeof n === "string" ? fail("#VALUE") : Number(n); };
const nums = (args: Arg[]) => args.flatMap((a) => a()).filter((v): v is number => typeof v === "number");
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const mean = (n: number[]) => (n.length ? sum(n) / n.length : fail("#DIV/0"));

/* arguments arrive uncalled, so IF works out only the side it needs */
const functions: Record<string, (...args: Arg[]) => Plain> = {
  SUM: (...a) => sum(nums(a)),
  AVG: (...a) => mean(nums(a)),
  AVERAGE: (...a) => mean(nums(a)),
  MIN: (...a) => { const n = nums(a); return n.length ? Math.min(...n) : 0; },
  MAX: (...a) => { const n = nums(a); return n.length ? Math.max(...n) : 0; },
  COUNT: (...a) => nums(a).length,
  /* 15 digits first: 1.005 * 100 is 100.49999999999999 */
  ROUND: (n, places) => { const v = num(n?.()), by = 10 ** (places ? num(places()) : 0); return (Math.sign(v) * Math.round(Number((Math.abs(v) * by).toPrecision(15)))) / by; },
  IF: (test, yes, no) => one((one(test?.()) ? yes : no ?? (() => ""))?.()),
};

function compare(op: string, a: Plain, b: Plain) {
  /* an empty cell counts as 0 next to a number; text ignores case */
  const like = (v: Plain, other: Plain) => (v === "" && typeof other === "number" ? 0 : typeof v === "string" ? v.toLowerCase() : v);
  const x = like(a, b), y = like(b, a);
  return op === "=" ? x === y : op === "<>" ? x !== y : op === "<" ? x < y : op === ">" ? x > y : op === "<=" ? x <= y : x >= y;
}

function calculate(source: string, get: (key: string) => Plain, columns: number, rows: number): Plain {
  const tokens = source.match(/"[^"]*"|\d*\.?\d+|\$?[A-Za-z]+\$?\d+|[A-Za-z]+|<=|>=|<>|\S/g) ?? [];
  let i = 0;
  const is = (...t: string[]) => t.includes(tokens[i]);
  const eat = (t: string) => { if (tokens[i++] !== t) fail("#ERROR"); };
  const cell = (t = "") => {
    const key = t.replace(/\$/g, "").toUpperCase(), [x, y] = spot(key);
    return /^[A-Z]\d+$/.test(key) && x < columns && y >= 0 && y < rows ? nameOf(x, y) : fail("#REF");
  };

  function atom(): Arg {
    const t = tokens[i++] ?? fail("#ERROR");
    if (t === "(") { const v = comparison(); eat(")"); return v; }
    if (/^".*"$/.test(t)) return () => t.slice(1, -1);
    if (/^[\d.]+$/.test(t)) return () => Number(t);
    if (is("(")) {
      const f = Object.hasOwn(functions, t.toUpperCase()) ? functions[t.toUpperCase()] : fail("#NAME"), args: Arg[] = [];
      do { i++; if (!is(")")) args.push(comparison()); } while (is(","));
      eat(")");
      return () => f(...args);
    }
    if (/\d$/.test(t)) {
      const from = cell(t);
      if (!is(":")) return () => get(from);
      i++;
      const all = box(from, cell(tokens[i++])).flat();
      return () => all.map(get);
    }
    return fail(/^[A-Z]+$/i.test(t) ? "#NAME" : "#ERROR");
  }
  function signed(): Arg {
    if (!is("-", "+")) return atom();
    const sign = tokens[i++] === "-" ? -1 : 1, v = signed();
    return () => sign * num(v());
  }
  /* one level of precedence: left to right */
  const level = (ops: string[], next: () => Arg, work: (op: string, a: Arg, b: Arg) => Plain) => () => {
    let left = next();
    while (is(...ops)) { const op = tokens[i++], a = left, b = next(); left = () => work(op, a, b); }
    return left;
  };
  const power = level(["^"], signed, (_, a, b) => num(a()) ** num(b()));
  const product = level(["*", "/"], power, (op, a, b) => { const x = num(a()), y = num(b()); return op === "*" ? x * y : y ? x / y : fail("#DIV/0"); });
  const total = level(["+", "-"], product, (op, a, b) => (op === "+" ? num(a()) + num(b()) : num(a()) - num(b())));
  const comparison = level(["=", "<>", "<", ">", "<=", ">="], total, (op, a, b) => compare(op, one(a()), one(b())));

  const result = comparison();
  if (i < tokens.length) fail("#ERROR");
  const v = one(result());
  return typeof v === "number" && !Number.isFinite(v) ? fail("#NUM") : v;
}

/** The value of every filled cell. Each one is worked out once, after the cells it needs. */
export function evaluate(cells: Record<string, string>, columns: number, rows: number): Record<string, Value> {
  const values: Record<string, Value> = {}, busy = new Set<string>();
  const get = (key: string): Plain => {
    if (!(key in values)) {
      if (busy.has(key)) fail("#LOOP");
      const text = cells[key] ?? "";
      busy.add(key);
      try { values[key] = text[0] === "=" ? calculate(text.slice(1), get, columns, rows) : /^[-+]?(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : text; }
      catch (e) { values[key] = { error: e instanceof Fault ? e.message : "#ERROR" }; }
      busy.delete(key);
    }
    const v = values[key];
    return typeof v === "object" ? fail(v.error) : v;
  };
  for (const key of Object.keys(cells)) try { get(key); } catch { /* kept in values */ }
  return values;
}

/* filling moves the cell names in a formula along, except the parts fixed with $ and anything in quotes */
function slide(text: string, by: number, rows: number) {
  if (text[0] !== "=") return text;
  return text.replace(/"[^"]*"|(\$?\b[A-Za-z])(\$?)(\d+)\b/g, (all, col?: string, fixed?: string, row?: string) => {
    const to = Number(row) + by;
    return !col || fixed ? all : to < 1 || to > rows ? "#REF" : col + to;
  });
}

/* ---- the grid ---- */

const words = { undo: "Undo", bold: "Bold", csv: "CSV", formula: "Formula", sum: "Sum", average: "Average", yes: "yes", no: "no" };

export function MiniSheet({
  value, onChange, title = "Spreadsheet", hint, columns = 6, rows = 14, start = "A1", fileName = "sheet.csv", locale = "en", labels,
}: {
  value: Sheet;
  onChange: (value: Sheet) => void;
  title?: string;
  hint?: string;
  /** up to 26 */
  columns?: number;
  rows?: number;
  /** the cell that starts selected */
  start?: string;
  fileName?: string;
  locale?: string;
  labels?: Partial<typeof words>;
}) {
  const t = { ...words, ...labels };
  const [{ at, from }, setSel] = useState({ at: start, from: start }); /* `from` stays put while Shift or the mouse stretches the selection */
  const [edit, setEdit] = useState<{ text: string; bar?: boolean } | null>(null);
  const [past, setPast] = useState<Sheet[]>([]);
  const table = useRef<HTMLTableElement>(null);
  const hold = useRef<"select" | "fill" | null>(null);
  const touch = useRef(false);
  const refocus = useRef(false);

  const { cells } = value, values = evaluate(cells, columns, rows);
  const area = box(from, at), chosen = area.flat();
  const [x, y] = spot(at);
  const show = (v: Value | undefined) =>
    v === undefined ? "" : typeof v === "object" ? v.error : typeof v === "boolean" ? (v ? t.yes : t.no) : typeof v === "string" ? v
      : new Intl.NumberFormat(locale, Number.isInteger(v) ? {} : Math.abs(v) < 0.01 ? { maximumSignificantDigits: 2 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v);

  const save = (next: Sheet) => { setPast([...past.slice(-59), value]); onChange(next); };
  const undo = () => { if (!past.length) return; onChange(past.at(-1)!); setPast(past.slice(0, -1)); };
  function put(entries: [string, string][]) {
    const next = { ...cells };
    for (const [key, raw] of entries) { const text = raw.trim(); if (text) next[key] = text; else delete next[key]; }
    if (entries.some(([key]) => next[key] !== cells[key])) save({ ...value, cells: next });
  }
  const go = (nx: number, ny: number, stretch = false) => {
    const key = nameOf(Math.max(0, Math.min(columns - 1, nx)), Math.max(0, Math.min(rows - 1, ny)));
    refocus.current = true;
    setSel({ at: key, from: stretch ? from : key });
  };
  const finish = (keep: boolean) => { if (edit && keep) put([[at, edit.text]]); setEdit(null); };
  const fill = (row: number) => put(chosen.map((key) => { const [cx, cy] = spot(key); return [key, slide(cells[nameOf(cx, row)] ?? "", cy - row, rows)]; }));
  const embolden = () => { const all = chosen.every((k) => value.bold.includes(k)); save({ ...value, bold: all ? value.bold.filter((k) => !chosen.includes(k)) : [...new Set([...value.bold, ...chosen])] }); };

  useEffect(() => {
    if (refocus.current && !edit) table.current?.querySelector<HTMLElement>("[data-at]")?.focus();
    refocus.current = false;
  });

  /* on the document: browsers do not agree on where a copy without selected text is sent */
  useEffect(() => {
    const mine = () => !edit && document.activeElement?.closest("table") === table.current;
    const copy = (e: ClipboardEvent) => {
      if (!mine()) return;
      e.preventDefault();
      e.clipboardData?.setData("text/plain", area.map((r) => r.map((k) => { const v = values[k]; return typeof v === "number" ? v : show(v); }).join("\t")).join("\n"));
      if (e.type === "cut") put(chosen.map((k) => [k, ""]));
    };
    const paste = (e: ClipboardEvent) => {
      if (!mine()) return;
      e.preventDefault();
      const lines = (e.clipboardData?.getData("text") ?? "").replace(/\r?\n$/, "").split(/\r?\n/).map((l) => l.split("\t"));
      const [left, top] = spot(chosen[0]);
      put(lines.flatMap((l, dy) => l.flatMap((v, dx): [string, string][] => (left + dx < columns && top + dy < rows ? [[nameOf(left + dx, top + dy), v]] : []))));
    };
    document.addEventListener("copy", copy);
    document.addEventListener("cut", copy);
    document.addEventListener("paste", paste);
    return () => { document.removeEventListener("copy", copy); document.removeEventListener("cut", copy); document.removeEventListener("paste", paste); };
  });

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const mod = e.metaKey || e.ctrlKey, key = e.key.toLowerCase(), flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
    if (edit) {
      if (e.nativeEvent.isComposing || !["enter", "tab", "escape"].includes(key)) return;
      e.preventDefault();
      finish(key !== "escape");
      const back = e.shiftKey ? -1 : 1;
      return key === "enter" ? go(x, y + back) : key === "tab" ? go(x + back, y) : go(x, y);
    }
    const step = { arrowleft: [-flip, 0], arrowright: [flip, 0], arrowup: [0, -1], arrowdown: [0, 1], pageup: [0, -10], pagedown: [0, 10], home: [-columns, mod ? -rows : 0], end: [columns, mod ? rows : 0] }[key];
    if (step) go(x + step[0], y + step[1], e.shiftKey);
    else if (key === "enter" || key === "f2") setEdit({ text: cells[at] ?? "" });
    else if (key === "delete" || key === "backspace") put(chosen.map((k) => [k, ""]));
    else if (mod && key === "z") undo();
    else if (mod && key === "b") embolden();
    else if (mod && key === "d") fill(spot(chosen[0])[1]);
    else if (mod && key === "a") { setSel({ at: "A1", from: nameOf(columns - 1, rows - 1) }); refocus.current = true; }
    else if (e.key.length === 1 && e.key !== " " && !mod && !e.altKey) setEdit({ text: e.key });
    else return;
    e.preventDefault();
  }

  const under = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY)?.closest("td")?.dataset.k ?? "");
  function onPointerDown(e: PointerEvent<HTMLTableElement>) {
    const el = e.target as Element, key = el.closest("td")?.dataset.k;
    touch.current = e.pointerType !== "mouse";
    if (!key || e.button || el.tagName === "INPUT") return;
    const grab = el.tagName === "I";
    if (touch.current && !grab) return; /* a finger may be scrolling: wait for the tap */
    finish(true);
    if (!grab) go(...spot(key), e.shiftKey);
    else setSel({ at, from: at });
    hold.current = grab ? "fill" : "select";
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent) {
    const key = hold.current && under(e);
    if (!key) return;
    const [nx, ny] = spot(key);
    if (hold.current === "fill" ? ny !== y : key !== at) go(hold.current === "fill" ? x : nx, ny, true);
  }
  function drop(done: boolean) {
    if (done && hold.current === "fill" && at !== from) fill(spot(from)[1]);
    hold.current = null;
  }

  function download() {
    const all = box("A1", nameOf(columns - 1, rows - 1)), used = all.findLastIndex((r) => r.some((k) => cells[k])) + 1;
    const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const text = all.slice(0, used).map((r) => r.map((k) => { const v = values[k]; return quote(typeof v === "number" ? String(v) : show(v)); }).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); /* the mark at the front makes Excel read it as UTF-8 */
    Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* cells named by the formula being typed */
  const inside = (k: string) => { const [cx, cy] = spot(k); return cx < columns && cy >= 0 && cy < rows; };
  const refs = new Set(edit?.text[0] === "="
    ? (edit.text.replace(/"[^"]*"|\$/g, "").toUpperCase().match(/\b[A-Z]\d+(:[A-Z]\d+)?\b/g) ?? []).map((r) => r.split(":")).filter((r) => r.every(inside)).flatMap(([a, b = a]) => box(a, b).flat())
    : []);
  const picked = chosen.map((k) => values[k]).filter((v): v is number => typeof v === "number");
  const status = picked.length > 1 ? `${t.sum} ${show(sum(picked))}, ${t.average} ${show(mean(picked))}` : cells[at]?.[0] === "=" ? cells[at] : "";

  return (
    <div className="uv-msht">
      <style href="uv-mini-sheet" precedence="medium">{css}</style>
      <div className="uv-msht-top">
        <h2>{title}</h2>
        <div>
          <button type="button" aria-disabled={!past.length} onClick={undo}>{t.undo}</button>
          <button type="button" aria-label={t.bold} aria-pressed={chosen.every((k) => value.bold.includes(k))} onClick={embolden}><b>B</b></button>
          <button type="button" onClick={download}>{t.csv}</button>
        </div>
      </div>
      <div className="uv-msht-fx">
        <output>{at}</output>
        <input
          aria-label={`${t.formula} ${at}`} dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" value={edit?.text ?? cells[at] ?? ""}
          onChange={(e) => setEdit({ text: e.target.value, bar: true })} onBlur={() => finish(true)}
          onKeyDown={(e) => { if (edit) onKeyDown(e); else if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); go(x, y); } }}
        />
      </div>
      <div className="uv-msht-wrap">
        <table
          ref={table} role="grid" aria-label={title} aria-multiselectable="true" onKeyDown={onKeyDown}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => drop(true)} onPointerCancel={() => drop(false)}
          onDoubleClick={(e) => { if (!edit && !(e.target as Element).closest("thead, th")) setEdit({ text: cells[at] ?? "" }); }}
          onClick={(e) => {
            const key = (e.target as Element).closest("td")?.dataset.k;
            if (!touch.current || !key || (e.target as Element).tagName === "INPUT") return;
            finish(true);
            if (key === at && !edit) setEdit({ text: cells[at] ?? "" }); /* a second tap edits */
            else go(...spot(key));
          }}
        >
          <thead><tr><td className="uv-msht-corner" aria-hidden="true" />{Array.from({ length: columns }, (_, c) => <th key={c} scope="col" data-on={c === x || undefined}>{nameOf(c, 0)[0]}</th>)}</tr></thead>
          <tbody>
            {box("A1", nameOf(columns - 1, rows - 1)).map((line, r) => (
              <tr key={r}>
                <th scope="row" data-on={r === y || undefined}>{r + 1}</th>
                {line.map((k) => {
                  const v = values[k], active = k === at;
                  const kind = [typeof v === "number" && "number", cells[k]?.[0] === "=" && "formula", typeof v === "object" && "error"].filter(Boolean).join(" ");
                  return (
                    <td
                      key={k} className="uv-msht-cell" data-k={k} data-kind={kind || undefined} data-bold={value.bold.includes(k) || undefined} data-ref={refs.has(k) || undefined} data-at={active || undefined}
                      tabIndex={active ? 0 : -1} aria-selected={chosen.includes(k)}
                    >
                      <bdi>{active && edit?.bar ? edit.text : show(v)}</bdi>
                      {active && edit && !edit.bar ? (
                        <input autoFocus aria-label={k} dir="auto" spellCheck={false} autoComplete="off" autoCapitalize="off" value={edit.text} onChange={(e) => setEdit({ text: e.target.value })} onBlur={() => finish(true)} onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)} />
                      ) : null}
                      {active && !edit ? <i /> : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="uv-msht-foot"><span>{hint}</span><span aria-live="polite">{status}</span></div>
    </div>
  );
}

/* a made-up budget */
const party: Sheet = {
  cells: {
    A1: "Item", B1: "How many", C1: "Each", D1: "Total", E1: "Who",
    A2: "Trestle tables", B2: "8", C2: "12.5", D2: "=B2*C2", E2: "Ruth",
    A3: "Bunting (m)", B3: "60", C3: "0.8", D3: "=B3*C3", E3: "Idris",
    A4: "Lemonade", B4: "45", C4: "1.2", D4: "=B4*C4", E4: "Ruth",
    A5: "Paper plates", B5: "120", C5: "0.15", D5: "=B5*C5", E5: "Vik",
    A6: "Brass band", B6: "1", C6: "180", D6: "=B6*C6", E6: "Ana",
    A8: "All of it", D8: "=SUM(D2:D6)", A9: "Neighbours", B9: "64", A10: "Each pays", D10: "=ROUND(D8/B9,2)",
  },
  bold: ["A1", "B1", "C1", "D1", "E1", "A8", "D8", "A10", "D10"],
};

export default function MiniSheetExample() {
  const [sheet, setSheet] = useState(party);
  return (
    <div style={{ padding: 14, borderRadius: 10, background: "#0f3d2e", fontFamily: '"Courier New", Courier, monospace' }}>
      <MiniSheet title="Street party" hint="Try =AVG(B2:B6) in an empty cell" start="D8" fileName="street-party.csv" value={sheet} onChange={setSheet} />
    </div>
  );
}
