"use client";

/**
 * Rich text editor. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <RichTextEditor label="Notes" value={html} onChange={setHtml} />
 *
 * Select text for the toolbar, type / on an empty line for blocks, or use markdown: "# ", "- ", "[] ", "> ".
 * Whatever comes in (the value, a paste, a drop) and goes out is rebuilt from a short list of tags by `cleanHtml`,
 * so scripts, handlers and javascript: links never get through. A form can still be forged: clean the HTML
 * on your server too. The text appears once the page has loaded, because cleaning needs a browser. To show
 * saved HTML elsewhere, put it through `cleanHtml` and give its box the class `uv-rte-doc`.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const css = `
.uv-rte, .uv-rte *, .uv-rte-doc, .uv-rte-doc * { box-sizing: border-box; }
.uv-rte, .uv-rte-doc { --_a: var(--uv-accent, #1b5f6c); --_soft: #5a6068; --_line: #dfe1db; --_side: #f0f1ed; --_tint: color-mix(in srgb, var(--_a) 13%, #fff); --_serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; --_mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace; color: var(--uv-ink, #23262a); }
.uv-rte { container-type: inline-size; display: flex; flex-direction: column; overflow: hidden; border: 1px solid var(--_line); border-radius: var(--uv-radius, 12px); background: var(--uv-surface, #fafaf7); font: 13px/1.4 system-ui, "Segoe UI", Roboto, sans-serif; }
.uv-rte:has(.uv-rte-doc:focus-visible) { border-color: var(--_a); }
.uv-rte button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-rte svg { display: block; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-rte :focus-visible { outline: 2px solid var(--_a); outline-offset: 1px; }
.uv-rte-mid { flex: 1; display: grid; min-height: 0; grid-template: minmax(0, 1fr) / minmax(0, 1fr); }
.uv-rte-page { position: relative; overflow: hidden auto; }

.uv-rte-doc { font: 18px/1.65 var(--_serif); overflow-wrap: break-word; }
.uv-rte .uv-rte-doc { max-width: 668px; min-height: 100%; margin: 0 auto; padding: 32px 18px 72px; outline: none; caret-color: var(--_a); }
.uv-rte-doc ::selection { background: #cfe3e6; }
.uv-rte-doc > * { margin: 0; }
.uv-rte-doc > * + * { margin-top: 16px; }
.uv-rte-doc h1 { font: 400 clamp(30px, 6cqi, 38px)/1.15 var(--_serif); letter-spacing: -.015em; }
.uv-rte-doc h1:first-child + p { font-size: 1.15em; line-height: 1.5; color: #3d4248; }
.uv-rte-doc h2 { margin-top: 40px; font: 400 26px/1.25 var(--_serif); letter-spacing: -.008em; }
.uv-rte-doc h3 { margin-top: 32px; font: 400 20px/1.3 var(--_serif); color: #3d4248; }
.uv-rte-doc :is(h2, h3) + * { margin-top: 8px; }
.uv-rte-doc > :first-child { margin-top: 0; }
.uv-rte-doc a { color: var(--_a); text-decoration: underline 1px; text-underline-offset: 3px; }
.uv-rte-doc mark { background: #fbeeb0; color: inherit; }
.uv-rte-doc code { font: .85em var(--_mono); }
.uv-rte-doc blockquote { margin-block: 24px; padding-block: 4px; padding-inline-start: 32px; font-size: 21px; font-style: italic; line-height: 1.45; color: #3d4248; }
.uv-rte-doc aside { position: relative; padding: 12px 16px; padding-inline-start: 44px; border-radius: 6px; background: var(--_tint); font: 15.5px/1.55 system-ui, "Segoe UI", Roboto, sans-serif; }
.uv-rte-doc aside::before { content: "i"; position: absolute; inset-inline-start: 14px; top: 15px; width: 18px; height: 18px; border: 1.75px solid var(--_a); border-radius: 50%; color: var(--_a); font: 700 12px/14.5px Georgia, serif; text-align: center; }
.uv-rte-doc pre { padding: 14px 16px; border: 1px solid var(--_line); border-radius: 6px; background: var(--_side); font: 13.5px/1.6 var(--_mono); white-space: pre-wrap; tab-size: 2; }
.uv-rte-doc hr { width: 72px; height: 0; margin: 36px auto; border: 0; border-top: 1px solid #b4b8b6; }
.uv-rte-doc :is(ul, ol) { padding: 0; padding-inline-start: 24px; }
.uv-rte-doc ul { list-style: disc; }
.uv-rte-doc ol { list-style: decimal; }
.uv-rte-doc :is(li + li, li :is(ul, ol)) { margin-top: 4px; }
.uv-rte-doc li::marker { color: #737982; }
.uv-rte-doc ul.check { padding: 0; list-style: none; }
.uv-rte-doc ul.check > li { position: relative; padding-inline-start: 32px; }
.uv-rte-doc ul.check > li::before { content: ""; position: absolute; inset-inline-start: 2px; top: .34em; width: 18px; height: 18px; border: 1.5px solid #8b9198; border-radius: 4px; background: #fff; }
.uv-rte ul.check > li::before { cursor: pointer; transition: background .15s, border-color .15s; }
.uv-rte-doc ul.check > li[data-done] { color: var(--_soft); text-decoration: line-through 1px #a9aeb3; }
.uv-rte-doc ul.check > li[data-done]::before { border-color: var(--_a); background: var(--_a); }
.uv-rte-doc ul.check > li[data-done]::after { content: ""; position: absolute; inset-inline-start: 8.5px; top: calc(.34em + 3px); width: 5px; height: 10px; border: solid var(--uv-on, #fff); border-width: 0 2px 2px 0; transform: rotate(42deg); }
.uv-rte-doc [data-hint]::before { content: attr(data-hint); position: absolute; color: #6d737b; pointer-events: none; }

.uv-rte-outline { min-width: 0; padding: 18px 12px; overflow-y: auto; border-inline-end: 1px solid var(--_line); background: var(--_side); }
.uv-rte-outline b { display: block; padding: 0 8px 8px; color: var(--_soft); font-size: 12px; font-weight: 600; }
.uv-rte-outline button { display: block; width: 100%; padding: 6px 8px; border-radius: 5px; color: var(--_soft); text-align: start; overflow-wrap: anywhere; }
.uv-rte-outline button[data-l="1"] { color: inherit; font-weight: 600; }
.uv-rte-outline button[data-l="3"] { padding-inline-start: 20px; }
.uv-rte-outline button:hover { background: #e6e8e2; }
.uv-rte-outline button[aria-current] { background: var(--_tint); color: var(--_a); font-weight: 600; }
.uv-rte-outline p { margin: 0; padding: 0 8px; color: var(--_soft); }
@container (max-width: 719px) { .uv-rte-outline { display: none; } }
@container (min-width: 720px) { .uv-rte-mid[data-outline] { grid-template-columns: 216px minmax(0, 1fr); } }

.uv-rte-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 14px; min-height: 40px; padding: 2px 14px 2px 6px; padding-inline: 6px 14px; border-top: 1px solid var(--_line); color: var(--_soft); font-size: 12px; font-variant-numeric: tabular-nums; }
.uv-rte-foot > div { display: flex; }
.uv-rte-foot button { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 6px; }
.uv-rte-foot button:hover:enabled { background: #e6e8e2; }
.uv-rte-foot button:disabled { color: #a9aeb3; cursor: default; }
.uv-rte:dir(rtl) .uv-rte-foot svg { transform: scaleX(-1); }
.uv-rte-foot > span:last-child { margin-inline-start: auto; }

.uv-rte-bar, .uv-rte-menu { position: fixed; inset: auto; margin: 0; border: 0; font: 13px/1.25 system-ui, "Segoe UI", Roboto, sans-serif; }
.uv-rte-bar { padding: 4px; overflow: visible; border-radius: 8px; background: #24272b; color: #f3f3ef; box-shadow: 0 1px 2px #14161a40, 0 8px 22px -8px #14161a73; animation: uv-rte-in .16s; }
.uv-rte-menu { width: 296px; max-width: calc(100vw - 16px); max-height: 304px; padding: 4px; overflow-y: auto; border-radius: 8px; background: #fff; color: #23262a; box-shadow: 0 0 0 1px #1e22261a, 0 10px 28px -10px #1e222652; animation: uv-rte-in .13s; }
@keyframes uv-rte-in { from { opacity: 0; transform: translateY(4px); } }
.uv-rte-bar > div, .uv-rte-bar form { display: flex; align-items: center; gap: 2px; }
.uv-rte-bar button { display: grid; place-items: center; min-width: 32px; height: 32px; padding: 0 6px; border-radius: 5px; font-weight: 600; }
.uv-rte-bar button:hover:enabled { background: #383c42; }
.uv-rte-bar button[aria-pressed="true"] { background: #f3f3ef; color: #24272b; }
.uv-rte-bar button:disabled { color: #7a7f86; cursor: default; }
.uv-rte-bar :is(b, i) { font: 700 16px/1 var(--_serif); }
.uv-rte-bar i { font-style: italic; font-weight: 400; }
.uv-rte-bar sub { margin-inline-start: 1px; font-size: 10px; vertical-align: baseline; }
.uv-rte-bar hr { width: 1px; height: 20px; margin: 0 4px; border: 0; background: #4a4e55; }
.uv-rte-bar :focus-visible { outline-color: #8cc7d1; outline-offset: -1px; }
.uv-rte-bar input { width: 232px; max-width: calc(100vw - 110px); height: 32px; margin: 0; padding: 0 8px; border: 0; border-radius: 5px; background: #383c42; color: inherit; font: inherit; }
.uv-rte-bar input::placeholder { color: #b6bac0; opacity: 1; }
.uv-rte-bar p { margin: 4px 8px; color: #f6c1ba; font-size: 12px; }
.uv-rte-opt { display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 44px; padding: 4px 8px 4px 6px; border-radius: 5px; cursor: pointer; }
.uv-rte-opt[aria-selected="true"] { background: var(--_tint); }
.uv-rte-opt > i { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid var(--_line); border-radius: 5px; background: #fafaf7; color: var(--_soft); font: 15px/1 var(--_serif); }
.uv-rte-opt > i svg { width: 16px; height: 16px; }
.uv-rte-opt b { display: block; font-weight: 500; }
.uv-rte-opt :is(small, kbd) { color: var(--_soft); font-size: 12px; }
.uv-rte-opt kbd { font-family: var(--_mono); }
.uv-rte-menu p { margin: 0; padding: 14px 10px; color: var(--_soft); }
.uv-rte-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .uv-rte-bar, .uv-rte-menu { animation: none; } .uv-rte ul.check > li::before { transition: none; } }
`;

/* ---------- cleaning: nothing is copied over, every element is made anew ---------- */
const GONE = "script, style, template, iframe, object, embed, svg, math, noscript, head, title, select, textarea, button, audio, video, canvas";
const BLOCK = "address, article, aside, blockquote, center, dd, div, dl, dt, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, p, pre, section, table, tbody, td, th, thead, tr, ul";
const LINES: Record<string, string> = { P: "p", H1: "h1", H2: "h2", H3: "h3", H4: "h3", H5: "h3", H6: "h3", BLOCKQUOTE: "blockquote", ASIDE: "aside" };
const MARKS: Record<string, string> = { B: "strong", STRONG: "strong", I: "em", EM: "em", U: "u", S: "s", STRIKE: "s", DEL: "s", CODE: "code", MARK: "mark" };
const HIGHLIGHT = "rgb(251, 238, 176)";
/* http, https, mailto, tel, or an address with no scheme at all */
const SAFE_LINK = /^(?:(?:https?|mailto|tel):|[^:/?#\s]*(?:[/?#]|$))\S*$/i;

function inline(from: Node, to: Element) {
  const make = (tag: string) => to.ownerDocument.createElement(tag);
  for (const node of from.childNodes) {
    if (node.nodeType === 3) to.append(node.textContent!);
    if (node.nodeType !== 1) continue;
    const el = node as HTMLElement;
    if (el.matches(GONE)) continue;
    if (el.tagName === "BR") { to.append(make("br")); continue; }
    if (/^[UO]L$/.test(el.tagName) && to.tagName === "LI") { to.append(list(el, to)); continue; }
    if (el.matches(BLOCK) && to.textContent!.trim()) to.append(make("br"));
    const { fontWeight, fontStyle, backgroundColor } = el.style;
    const tags = new Set<string>();
    if (MARKS[el.tagName] && !(MARKS[el.tagName] === "strong" && /^(normal|400)$/.test(fontWeight))) tags.add(MARKS[el.tagName]);
    if (/^(bold|[6-9]00)$/.test(fontWeight)) tags.add("strong");
    if (fontStyle === "italic") tags.add("em");
    if (backgroundColor === HIGHLIGHT) tags.add("mark");
    let into = to;
    const href = el.tagName === "A" ? (el.getAttribute("href") ?? "").trim() : "";
    const wrap = (e: Element) => { into.append(e); into = e; };
    if (href && SAFE_LINK.test(href)) { const a = make("a"); a.setAttribute("href", href); wrap(a); }
    for (const t of tags) if (!to.closest(t)) wrap(make(t));
    inline(el, into);
    if (into !== to && !into.childNodes.length) into.remove();
  }
}
function list(from: Element, near: Element) {
  const make = (tag: string) => near.ownerDocument.createElement(tag);
  const out = make(from.tagName.toLowerCase()), check = from.tagName === "UL" && from.classList.contains("check");
  if (check) out.className = "check";
  for (const el of from.children) {
    /* a browser's own indent puts a list straight inside a list */
    if (/^[UO]L$/.test(el.tagName)) { if (!out.lastElementChild) out.append(make("li")); out.lastElementChild!.append(list(el, near)); continue; }
    if (el.matches(GONE)) continue;
    const li = make("li");
    if (check && el.hasAttribute("data-done")) li.setAttribute("data-done", "");
    inline(el, li);
    out.append(li);
  }
  return out;
}
function rebuild(from: Node, out: Element) {
  const make = (tag: string) => out.ownerDocument.createElement(tag);
  let line: Element | null = null; /* loose text gathers in one paragraph */
  for (const node of [...from.childNodes]) {
    const el = node.nodeType === 1 ? (node as HTMLElement) : null;
    if (el?.matches(GONE)) continue;
    if (!el || (!el.matches(BLOCK) && !el.querySelector(BLOCK))) {
      if (!line && (node.nodeType === 8 || !(node.textContent!.trim()))) continue;
      if (el?.tagName === "BR") { line = null; continue; }
      if (!line) out.append((line = make("p")));
      const holder = make("div");
      holder.append(node.cloneNode(true));
      inline(holder, line);
      continue;
    }
    line = null;
    if (el.tagName === "HR") out.append(make("hr"));
    else if (el.tagName === "PRE") { const pre = make("pre"); el.querySelectorAll("br").forEach((b) => b.replaceWith("\n")); pre.textContent = el.textContent!.replace(/\n$/, ""); out.append(pre); }
    else if (/^[UO]L$/.test(el.tagName)) { const l = list(el, out); if (l.childElementCount) out.append(l); }
    else if (LINES[el.tagName]) { const b = make(LINES[el.tagName]); inline(el, b); if (!b.textContent && !b.querySelector("br")) b.append(make("br")); out.append(b); }
    else rebuild(el, out);
  }
}
/** Rebuilds HTML from the tags this editor knows. Parsing runs nothing and loads nothing. Browser only. */
export function cleanHtml(html: string) {
  const page = new DOMParser().parseFromString(html, "text/html");
  const out = page.createElement("div");
  rebuild(page.body, out);
  while (out.lastElementChild?.tagName === "P" && !out.lastElementChild.textContent) out.lastElementChild.remove();
  return out.innerHTML;
}
/* the browser's highlight command only takes off a colour it could have put on */
const forEditing = (html: string) => html.replaceAll("<mark>", `<span style="background-color: ${HIGHLIGHT}">`).replaceAll("</mark>", "</span>");

/* ---------- blocks ---------- */
export type BlockKind = "h1" | "h2" | "h3" | "ul" | "ol" | "check" | "quote" | "hr" | "code" | "callout";
export type Block = { kind: BlockKind; title: string; note: string; /** more words that find it */ words?: string };
export const allBlocks: Block[] = [
  { kind: "h1", title: "Heading 1", note: "The title of a part", words: "big" },
  { kind: "h2", title: "Heading 2", note: "A section" },
  { kind: "h3", title: "Heading 3", note: "A smaller section", words: "subsection" },
  { kind: "ul", title: "Bulleted list", note: "Points in no special order", words: "unordered points" },
  { kind: "ol", title: "Numbered list", note: "Steps in order", words: "ordered steps" },
  { kind: "check", title: "Checklist", note: "Things to tick off", words: "todo tasks" },
  { kind: "quote", title: "Quote", note: "Set a line apart", words: "blockquote" },
  { kind: "hr", title: "Divider", note: "A pause between parts", words: "line rule separator" },
  { kind: "code", title: "Code block", note: "Monospaced, keeps its spacing", words: "pre snippet" },
  { kind: "callout", title: "Callout", note: "A note not to be missed", words: "tip info aside" },
];
const KEYS: Record<BlockKind, string[]> = { h1: ["#"], h2: ["##"], h3: ["###"], ul: ["-", "*", "+"], ol: ["1."], check: ["[]", "[ ]", "[x]"], quote: [">"], hr: ["---"], code: ["```"], callout: ["!"] };
const TAGS: Partial<Record<BlockKind, string>> = { h1: "H1", h2: "H2", h3: "H3", quote: "BLOCKQUOTE", code: "PRE", callout: "ASIDE" };
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const H = ({ n }: { n: string }) => <span>H<sub>{n}</sub></span>;
const bullets = "M10 6.5h10M10 12h10M10 17.5h10";
const GLYPHS: Record<BlockKind, ReactNode> = {
  h1: <H n="1" />, h2: <H n="2" />, h3: <H n="3" />, ul: <Icon d={`${bullets}M5 6.5h.01M5 12h.01M5 17.5h.01`} />, ol: <Icon d={`${bullets}M4 5l1.5-1v5M4 15h2.5l-2.5 4h2.5`} />,
  check: <Icon d="M4 4h16v16H4zM8.5 12l2.5 2.5 4.5-5" />, hr: <Icon d="M4 12h16" />, code: <Icon d="m9 8-4 4 4 4M15 8l4 4-4 4" />, callout: <Icon d="M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 11v5.5M12 7.8v.1" />,
  quote: <Icon d="M10 7H6a1.5 1.5 0 0 0-1.5 1.5V12H10zM10 12c0 3-1.5 5-4 5.5M19.5 7h-4A1.5 1.5 0 0 0 14 8.5V12h5.5zM19.5 12c0 3-1.5 5-4 5.5" />,
};

/** Every word the editor shows, apart from the names of the blocks. */
export const editorText = {
  hint: "Type / for blocks", none: "No block with that name. Press Esc to keep typing.", undo: "Undo", redo: "Redo", outline: "Outline", noOutline: "Headings you add will gather here.",
  bar: "Format selected text", bold: "Bold", italic: "Italic", link: "Link", mark: "Highlight", heading: "Heading", address: "Link address", paste: "Paste or type a link", apply: "Apply link", remove: "Remove link", badLink: "That doesn’t look like a link",
  menu: "Insert a block", done: "Done", notDone: "Not done",
  words: (n: number, picked: number) => (picked ? `${picked} of ${n} words` : n === 1 ? "1 word" : `${n} words`),
  minutes: (n: number) => `${n} min read`,
  tasks: (done: number, all: number) => `${done} of ${all} tasks`,
};

/* ---------- finding the caret ---------- */
const elementOf = (n: Node) => (n.nodeType === 1 ? (n as Element) : n.parentElement!);
const bare = (el: Element) => !el.textContent!.replace(/​/g, "");
const wordsIn = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’.-]*/gu) ?? []).length;
const run = (command: string, value?: string) => document.execCommand(command, false, value);
function select(range: Range) { const s = getSelection()!; s.removeAllRanges(); s.addRange(range); }
function caretTo(el: Element, end = false) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(!end); select(r); }
/* only when the selection is inside the document being edited */
function selected(root: Element) { const s = getSelection(); const r = s?.rangeCount ? s.getRangeAt(0) : null; return r && root.contains(r.commonAncestorContainer) ? r : null; }
function blockOf(root: Element, node: Node, offset = 0) {
  if (node === root) return (root.children[offset] ?? root.lastElementChild)!;
  let e = elementOf(node);
  while (e.parentElement !== root) e = e.parentElement!;
  return e;
}
const lineOf = (root: Element, r: Range) => { const li = r.startContainer === root ? null : elementOf(r.startContainer).closest("li"); return li && root.contains(li) ? li : blockOf(root, r.startContainer, r.startOffset); };
function part(line: Element, r: Range, side: "before" | "after") {
  const p = document.createRange();
  p.selectNodeContents(line);
  if (side === "before") p.setEnd(r.startContainer, r.startOffset); else p.setStart(r.endContainer, r.endOffset);
  return p;
}
/* there is always a paragraph to step out into */
function keepParagraph(root: Element) { if (root.lastElementChild?.tagName !== "P") { const p = document.createElement("p"); p.append(document.createElement("br")); root.append(p); } }
function tidyLink(v: string) {
  if (/^(https?:\/\/|mailto:|tel:|#|\/)\S+$/i.test(v)) return v;
  if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(v)) return `https://${v}`;
  return /^[^\s@:]+@[^\s@:]+\.[^\s@:]+$/.test(v) ? `mailto:${v}` : null;
}
/* above the text if it fits there, below if not; hidden while the text is scrolled out of the page */
function place(pop: HTMLElement, at: DOMRect, page: DOMRect, above: boolean, rtl: boolean) {
  const w = pop.offsetWidth, h = pop.offsetHeight, up = at.top - h - 8, down = at.bottom + 8;
  const top = above ? (up < Math.max(8, page.top) ? down : up) : down + h > innerHeight - 8 ? up : down;
  const left = above ? at.left + at.width / 2 - w / 2 : rtl ? at.right - w : at.left;
  pop.style.left = `${Math.round(Math.max(8, Math.min(left, innerWidth - w - 8)))}px`;
  pop.style.top = `${Math.round(Math.max(8, Math.min(top, innerHeight - h - 8)))}px`;
  pop.style.visibility = at.bottom < page.top || at.top > page.bottom ? "hidden" : "";
}

type Bar = { bold: boolean; italic: boolean; mark: boolean; link: boolean; tag: string; locked: boolean };
const nothing = { html: "", words: 0, heads: [] as { level: string; text: string }[], tasks: 0, done: 0, undo: false, redo: false };

export function RichTextEditor({ value, defaultValue = "", onChange, label, name, height = "min(640px, 90dvh)", outline = true, blocks = allBlocks, text, status }: {
  /** HTML, cleaned before it is shown */
  value?: string;
  defaultValue?: string;
  onChange?: (html: string) => void;
  /** what is being written, for screen readers */
  label: string;
  /** sends the HTML with a form */
  name?: string;
  height?: string | number;
  /** the headings beside the page, where there is room for them */
  outline?: boolean;
  /** the blocks on offer, in the / menu and as markdown; pass your own list to leave some out or translate them */
  blocks?: Block[];
  text?: Partial<typeof editorText>;
  /** the end of the bottom bar: "Saved", for one */
  status?: ReactNode;
}) {
  const t = { ...editorText, ...text };
  const id = useId();
  const doc = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), menu = useRef<HTMLDivElement>(null);
  const last = useRef<string>(null); /* the HTML both sides already agree on */
  const quiet = useRef<Element>(null); /* the line whose menu was closed with Escape */
  const dragging = useRef(false);
  const [info, setInfo] = useState(nothing);
  const [picked, setPicked] = useState(0);
  const [marks, setMarks] = useState<Bar | null>(null);
  const [link, setLink] = useState<{ range: Range; href: string | null; bad: boolean } | null>(null);
  const [slash, setSlash] = useState<{ q: string; i: number } | null>(null);
  const [here, setHere] = useState(0);
  const [said, setSaid] = useState("");
  const html = value ?? defaultValue;
  const options = slash ? blocks.filter((b) => `${b.title} ${b.words ?? ""} ${b.kind}`.toLowerCase().includes(slash.q)) : [];

  /* ---------- what the document says now ---------- */
  function hint(root: HTMLElement) {
    const r = selected(root), empty = [...root.children].every((c) => c.tagName === "P" && bare(c)) ? root.firstElementChild : null;
    const line = r?.collapsed && document.activeElement === root ? lineOf(root, r) : empty;
    const on = line && line.parentElement === root && bare(line) && !line.querySelector("img, br + br") ? line : null;
    root.querySelectorAll("[data-hint]").forEach((n) => n !== on && n.removeAttribute("data-hint"));
    const words = !on ? "" : on.tagName === "P" ? t.hint : /^H\d$/.test(on.tagName) ? t.heading : "";
    if (on && words && on.getAttribute("data-hint") !== words) on.setAttribute("data-hint", words);
  }
  function follow(linking = link !== null) {
    const root = doc.current!;
    hint(root);
    if (linking) return;
    const r = selected(root), words = r && !r.collapsed ? r.toString() : "";
    setPicked(wordsIn(words));
    const inCode = r && [blockOf(root, r.startContainer, r.startOffset), blockOf(root, r.endContainer, r.endOffset)].every((b) => b?.tagName === "PRE");
    if (!r || !words.trim() || inCode || dragging.current) { if (!bar.current?.contains(document.activeElement)) setMarks(null); }
    else {
      const line = lineOf(root, r), { startContainer: c, startOffset: o } = r;
      /* a selection that starts at the very end of one piece of text really starts in the next */
      const from = elementOf(c.nodeType === 3 && o === c.textContent!.length && c.nextSibling ? c.nextSibling : c === root ? line : c);
      const colour = from.closest<HTMLElement>("[style*='background-color']");
      setMarks({ bold: document.queryCommandState("bold"), italic: document.queryCommandState("italic"), link: Boolean(from.closest("a") ?? (from !== line && from.querySelector("a"))), mark: colour?.style.backgroundColor === HIGHLIGHT, tag: line.tagName, locked: /^(LI|PRE)$/.test(line.tagName) });
    }
    const line = r?.collapsed && document.activeElement === root ? lineOf(root, r) : null;
    const typed = line?.tagName === "P" && line.parentElement === root && !part(line, r!, "after").toString() ? /^\/([^/]*)$/.exec(line.textContent!.replace(/ /g, " ")) : null;
    if (!typed) quiet.current = null;
    if (!typed || quiet.current === line) return setSlash(null);
    const q = typed[1].trim().toLowerCase();
    setSlash((s) => (s?.q === q ? s : { q, i: 0 }));
  }
  /* every change passes here: typing, undo, a tick, a new value */
  function read() {
    const root = doc.current!;
    if (!root.firstElementChild) { const had = document.activeElement === root; root.replaceChildren(); keepParagraph(root); if (had) caretTo(root.firstElementChild!); }
    keepParagraph(root);
    const now = cleanHtml(root.innerHTML);
    setInfo({
      html: now, words: wordsIn(root.innerText), undo: document.queryCommandEnabled("undo"), redo: document.queryCommandEnabled("redo"),
      heads: headings().map((h) => ({ level: h.tagName[1], text: h.textContent!.trim() })),
      tasks: root.querySelectorAll("ul.check > li").length, done: root.querySelectorAll("ul.check > li[data-done]").length,
    });
    if (now !== last.current) { last.current = now; onChange?.(now); }
    follow();
  }
  const headings = () => [...doc.current!.querySelectorAll<HTMLElement>(":scope > :is(h1, h2, h3)")].filter((h) => h.textContent!.trim());

  const latest = useRef({ read, follow });
  useEffect(() => { latest.current = { read, follow }; });
  useEffect(() => {
    const root = doc.current!;
    run("defaultParagraphSeparator", "p");
    const changes = new MutationObserver(() => latest.current.read());
    changes.observe(root, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["data-done", "href", "style", "class"] });
    const first = requestAnimationFrame(() => latest.current.read());
    const moved = () => { if (dragging.current) setMarks(null); else latest.current.follow(); };
    const up = () => { if (dragging.current) { dragging.current = false; setTimeout(() => latest.current.follow()); } };
    /* dropped HTML gets the same treatment as pasted HTML */
    const drop = (e: InputEvent) => { if (e.inputType === "insertFromDrop" && e.dataTransfer) { e.preventDefault(); insert(root, e.dataTransfer); } };
    document.addEventListener("selectionchange", moved);
    addEventListener("pointerup", up);
    root.addEventListener("beforeinput", drop);
    return () => { cancelAnimationFrame(first); changes.disconnect(); document.removeEventListener("selectionchange", moved); removeEventListener("pointerup", up); root.removeEventListener("beforeinput", drop); };
  }, []);
  /* our own changes come back as the same HTML and are left alone, so the caret stays */
  useEffect(() => {
    if (last.current !== null && html === last.current) return;
    const clean = cleanHtml(html);
    if (clean === last.current) return;
    last.current = clean;
    doc.current!.innerHTML = forEditing(clean) || "<p><br></p>";
  }, [html]);

  /* ---------- the two things that float ---------- */
  const floating = Boolean(marks || slash);
  useLayoutEffect(() => {
    if (!floating) return;
    const root = doc.current!, rtl = getComputedStyle(root).direction === "rtl";
    const put = () => {
      const pop = bar.current ?? menu.current, r = link?.range ?? selected(root);
      if (!pop || !r) return;
      if (!pop.matches(":popover-open")) pop.showPopover();
      const first = [...r.getClientRects()].find((b) => b.width) ?? r.getBoundingClientRect(), line = lineOf(root, r).getBoundingClientRect();
      const box = bar.current ? (first.height ? first : line) : new DOMRect(line.left, first.top || line.top, line.width, first.height || line.height);
      place(pop, box, page.current!.getBoundingClientRect(), Boolean(bar.current), rtl);
    };
    put();
    addEventListener("scroll", put, true);
    addEventListener("resize", put);
    return () => { removeEventListener("scroll", put, true); removeEventListener("resize", put); };
  }, [floating, marks, link, slash]);
  useEffect(() => { menu.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [slash]);

  /* ---------- changing it: always through the browser's commands, so its undo knows ---------- */
  function back() { const root = doc.current!, r = selected(root)?.cloneRange(); root.focus({ preventScroll: true }); if (r) select(r); return root; }
  function setBlock(kind: BlockKind) {
    const root = back(), tag = TAGS[kind];
    if (tag) run("formatBlock", tag);
    else if (kind === "hr") {
      run("insertHTML", "<hr><p><br></p>");
      const now = lineOf(root, selected(root)!);
      if (now.tagName === "HR") { keepParagraph(root); caretTo(now.nextElementSibling!); }
    } else {
      /* the browser's list command would put the list inside the paragraph, and a heading would keep it inside */
      if (lineOf(root, selected(root)!).tagName !== "P") run("formatBlock", "P");
      const line = lineOf(root, selected(root)!), all = document.createRange(), name = kind === "ol" ? "ol" : "ul";
      all.selectNodeContents(line);
      const inner = bare(line) ? "<br>" : line.innerHTML;
      select(all);
      run("insertHTML", `<${name}${kind === "check" ? ' class="check"' : ""}><li>${inner}</li></${name}>`);
      const li = lineOf(root, selected(root)!);
      if (li.tagName === "LI") caretTo(li);
    }
    keepParagraph(root);
  }
  function choose(b: Block | undefined) {
    if (!b) return;
    const root = back(), all = document.createRange();
    all.selectNodeContents(lineOf(root, selected(root)!));
    select(all);
    run("delete");
    setBlock(b.kind);
    setSlash(null);
    setSaid(b.title);
  }
  function markdown() {
    const root = doc.current!, r = selected(root);
    if (!r?.collapsed) return;
    const line = lineOf(root, r);
    if (line.parentElement !== root || !/^(P|H[123])$/.test(line.tagName)) return;
    const before = part(line, r, "before"), typed = before.toString().replace(/[  ]$/, "").replace(/ /g, " ");
    const kind = blocks.find((b) => KEYS[b.kind].includes(typed))?.kind;
    if (!kind || (kind === "hr" && part(line, r, "after").toString())) return;
    select(before);
    run("delete");
    setBlock(kind);
    if (typed === "[x]") lineOf(root, selected(root)!).setAttribute("data-done", "");
  }
  /* an empty paragraph after the block: made inside it, it would stay inside it */
  function leave(root: Element, block: Element) {
    keepParagraph(root);
    const next = block.nextElementSibling!;
    caretTo(next);
    if (next.tagName !== "P" || !bare(next)) { run("insertParagraph"); caretTo(block.nextElementSibling!); }
  }
  function tick(li: Element) { const on = li.toggleAttribute("data-done"); setSaid(`${on ? t.done : t.notDone}: ${li.textContent}`); }
  function format(command: "bold" | "italic" | "mark") {
    back();
    run("styleWithCSS", String(command === "mark"));
    if (command === "mark") run("hiliteColor", marks?.mark ? "transparent" : HIGHLIGHT); else run(command);
    run("styleWithCSS", "false");
    follow();
  }
  function heading(tag: string) { back(); run("formatBlock", marks?.tag === tag ? "P" : tag); follow(); }
  function openLink() {
    const r = selected(doc.current!)!.cloneRange();
    const touching = [...doc.current!.querySelectorAll("a")].find((a) => r.intersectsNode(a) && (a.contains(r.startContainer) || r.toString().includes(a.textContent!)));
    setLink({ range: r, href: touching?.getAttribute("href") ?? null, bad: false });
  }
  function closeLink(command?: "createLink" | "unlink", url?: string) {
    const range = link!.range;
    doc.current!.focus({ preventScroll: true });
    select(range);
    if (command) run(command, url);
    setLink(null);
    follow(false);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    const root = doc.current!, mod = e.metaKey || e.ctrlKey, key = e.key.toLowerCase(), r = selected(root);
    if (!r) return;
    const line = lineOf(root, r), block = blockOf(root, r.startContainer, r.startOffset);
    const does = (work?: () => void) => { e.preventDefault(); work?.(); };
    if (slash) {
      const d = { arrowdown: 1, arrowup: -1 }[key];
      if (d) return does(() => options.length && setSlash({ ...slash, i: (slash.i + d + options.length) % options.length }));
      if ((key === "enter" || key === "tab") && options.length) return does(() => choose(options[slash.i]));
      if (key === "escape") return does(() => { quiet.current = line; setSlash(null); });
    }
    if (marks) {
      if (key === "escape") return does(() => { r.collapse(false); select(r); });
      if (mod && key === "k") return does(openLink);
      if (mod && e.shiftKey && key === "h") return does(() => format("mark"));
      if (e.altKey && key === "f10") return does(() => bar.current?.querySelector("button")?.focus());
    }
    if (line.tagName === "LI") {
      if (mod && key === "enter" && line.closest("ul.check")) return does(() => tick(line));
      if (key === "tab" && (e.shiftKey ? line.parentElement !== block : line.previousElementSibling)) return does(() => run(e.shiftKey ? "outdent" : "indent"));
    }
    if (!r.collapsed || line !== block) return;
    const after = part(block, r, "after").toString(), before = part(block, r, "before");
    if (key === "enter" && !e.shiftKey && !mod) {
      if (block.tagName === "PRE") return does(() => {
        const end = before.cloneContents().lastChild, blank = end?.nodeName === "BR" || end?.textContent?.endsWith("\n");
        if (after.trim() || (!blank && before.toString())) return run("insertLineBreak");
        if (blank) run("delete"); /* a second blank line at the end leaves the code */
        leave(root, block);
      });
      if (/^(BLOCKQUOTE|ASIDE)$/.test(block.tagName) && !after) return does(() => { if (bare(block)) run("formatBlock", "P"); else leave(root, block); });
    }
    if (key === "backspace" && /^(H[123]|BLOCKQUOTE|ASIDE|PRE)$/.test(block.tagName) && !before.toString()) return does(() => run("formatBlock", "P"));
  }

  const button = (name: string, on: boolean, act: () => void, face: ReactNode, off = false) => <button type="button" aria-label={name} title={name} aria-pressed={on} disabled={off} onClick={act}>{face}</button>;
  const spy = () => { const top = page.current!.getBoundingClientRect().top + 72, p = page.current!; const all = headings(); setHere(p.scrollTop && p.scrollTop + p.clientHeight >= p.scrollHeight - 4 ? all.length - 1 : Math.max(0, all.findLastIndex((h) => h.getBoundingClientRect().top <= top))); };
  function jump(i: number) {
    const h = headings()[i], p = page.current!;
    p.scrollTo({ top: h.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop - 28, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    doc.current!.focus({ preventScroll: true });
    caretTo(h, true);
  }

  return (
    <div className="uv-rte" style={{ height }}>
      <style href="uv-rich-text-editor" precedence="medium">{css}</style>
      <div className="uv-rte-mid" data-outline={outline || undefined}>
        {outline ? (
          <nav className="uv-rte-outline" aria-label={t.outline}>
            <b aria-hidden="true">{t.outline}</b>
            {info.heads.length ? info.heads.map((h, i) => <button key={i} type="button" data-l={h.level} aria-current={i === here || undefined} onClick={() => jump(i)}>{h.text}</button>) : <p>{t.noOutline}</p>}
          </nav>
        ) : null}
        <div className="uv-rte-page" ref={page} onScroll={spy}>
          <div
            ref={doc} className="uv-rte-doc" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} aria-controls={slash ? `${id}-menu` : undefined} aria-activedescendant={slash && options.length ? `${id}-${slash.i}` : undefined}
            onKeyDown={onKeyDown}
            onInput={(e) => { const n = e.nativeEvent as InputEvent; if (n.inputType === "insertText" && /^[  ]$/.test(n.data ?? "")) markdown(); }}
            onPaste={(e) => { e.preventDefault(); insert(e.currentTarget, e.clipboardData); }}
            onPointerDown={(e) => {
              dragging.current = true;
              const li = (e.target as Element).closest("ul.check > li"), box = li?.getBoundingClientRect();
              if (li && box && (getComputedStyle(li).direction === "rtl" ? box.right - e.clientX : e.clientX - box.left) < 26) { e.preventDefault(); tick(li); }
            }}
            onClick={(e) => { if ((e.target as Element).closest("a")) e.preventDefault(); }}
            onFocus={() => follow()} onBlur={() => setTimeout(() => doc.current && latest.current.follow())}
          />
        </div>
      </div>
      <div className="uv-rte-foot">
        <div onPointerDown={(e) => e.preventDefault()}>
          <button type="button" aria-label={t.undo} title={t.undo} disabled={!info.undo} onClick={() => { back(); run("undo"); }}><Icon d="M8.5 5 4 9.5 8.5 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3" /></button>
          <button type="button" aria-label={t.redo} title={t.redo} disabled={!info.redo} onClick={() => { back(); run("redo"); }}><Icon d="M15.5 5 20 9.5 15.5 14M20 9.5H10a5.5 5.5 0 0 0 0 11h3" /></button>
        </div>
        <span>{t.words(info.words, picked)}</span>
        {info.words ? <span>{t.minutes(Math.ceil(info.words / 220))}</span> : null}
        {info.tasks ? <span>{t.tasks(info.done, info.tasks)}</span> : null}
        <span>{status ?? t.hint}</span>
      </div>
      {name ? <input type="hidden" name={name} value={info.html} /> : null}
      <span className="uv-rte-vh" role="status">{said}</span>

      {marks ? (
        <div ref={bar} popover="manual" className="uv-rte-bar">
          {link ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const typed = String(new FormData(e.currentTarget).get("url")).trim(), url = tidyLink(typed);
                if (url) closeLink("createLink", url); else if (!typed) closeLink(link.href === null ? undefined : "unlink"); else { setLink({ ...link, bad: true }); e.currentTarget.querySelector("input")!.focus(); }
              }}
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeLink(); } }}
              onBlur={(e) => { /* going to another window to copy the address is fine */ if (document.hasFocus() && !e.currentTarget.contains(e.relatedTarget)) { setLink(null); setMarks(null); } }}
            >
              <input name="url" type="text" inputMode="url" aria-label={t.address} aria-invalid={link.bad} aria-describedby={link.bad ? `${id}-bad` : undefined} placeholder={t.paste} defaultValue={link.href ?? ""} autoComplete="off" spellCheck={false} dir="ltr" autoFocus />
              <button aria-label={t.apply} title={t.apply}><Icon d="m5 12.5 4.5 4.5L19 7.5" /></button>
              {link.href === null ? null : <button type="button" aria-label={t.remove} title={t.remove} onClick={() => closeLink("unlink")}><Icon d="M4.5 7h15M9.5 4h5M6.5 7l.8 13h9.4l.8-13" /></button>}
            </form>
          ) : (
            <div
              role="toolbar" aria-label={t.bar} onPointerDown={(e) => e.preventDefault()}
              onKeyDown={(e) => {
                const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button:enabled")], rtl = getComputedStyle(e.currentTarget).direction === "rtl";
                const d = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
                if (d) { e.preventDefault(); all.at((all.indexOf(document.activeElement as HTMLElement) + d) % all.length)?.focus(); }
                if (e.key === "Escape") { e.preventDefault(); back(); }
              }}
            >
              {button(t.bold, marks.bold, () => format("bold"), <b>B</b>)}
              {button(t.italic, marks.italic, () => format("italic"), <i>I</i>)}
              {button(t.link, marks.link, openLink, <Icon d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />)}
              {button(t.mark, marks.mark, () => format("mark"), <Icon d="m14.5 4.5 5 5L11 18H6v-5zM12 7l5 5M4 21h16" />)}
              {blocks.some((b) => /^h\d$/.test(b.kind)) ? <hr /> : null}
              {blocks.map((b) => (/^h\d$/.test(b.kind) ? <span key={b.kind}>{button(b.title, marks.tag === TAGS[b.kind], () => heading(TAGS[b.kind]!), <H n={b.kind[1]} />, marks.locked)}</span> : null))}
            </div>
          )}
          {link?.bad ? <p id={`${id}-bad`} role="alert">{t.badLink}</p> : null}
        </div>
      ) : slash ? (
        <div ref={menu} popover="manual" className="uv-rte-menu" id={`${id}-menu`} role="listbox" aria-label={t.menu} onPointerDown={(e) => e.preventDefault()}>
          {options.map((b, i) => (
            <div key={b.kind} id={`${id}-${i}`} role="option" aria-selected={i === slash.i} className="uv-rte-opt" onPointerMove={() => i !== slash.i && setSlash({ ...slash, i })} onClick={() => choose(b)}>
              <i aria-hidden="true">{GLYPHS[b.kind]}</i><span><b>{b.title}</b><small>{b.note}</small></span><kbd dir="ltr">{KEYS[b.kind][0]}</kbd>
            </div>
          ))}
          {options.length ? null : <p>{t.none}</p>}
        </div>
      ) : null}
    </div>
  );
}

/* pasted or dropped: blocks only where a block can go, otherwise the words */
function insert(root: Element, data: DataTransfer) {
  const r = selected(root), plain = data.getData("text/plain"), rich = data.getData("text/html");
  if (!r) return;
  const line = lineOf(root, r), box = document.createElement("template");
  box.innerHTML = line.tagName === "PRE" || !rich ? "" : forEditing(cleanHtml(rich));
  const parts = box.content.children;
  if (parts.length === 1 && parts[0].tagName === "P") run("insertHTML", parts[0].innerHTML);
  else if (parts.length && line.tagName === "P") run("insertHTML", box.innerHTML);
  else if (plain && line.tagName === "PRE") run("insertHTML", plain.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`));
  else if (plain) run("insertText", plain);
}

/* sample text */
const sample = `<h1>The logbook habit</h1><p>Every ship I have worked on kept a logbook, and not one of them kept it for the sailors on watch. It was written for whoever came aboard next, tired and short of context.</p><h2>Write for the next watch</h2><p>A good entry is <strong>plainer than you think it needs to be</strong>: the hour, the conditions, what you did, and <em>what you expected to happen next</em>.</p><p>There is one rule on the <a href="#ferry">Tórshavn ferry</a>. <mark>If a stranger couldn’t take over your watch from the page</mark>, you haven’t finished writing.</p><blockquote>Write the entry you will wish you had found.</blockquote><h2>What goes in an entry</h2><ul><li>The time, and who is writing.</li><li>What you changed, and why you changed it.</li></ul><aside>Leave out your opinion of the weather. Write down the barometer.</aside><pre>16:40  Y. Tanaka on watch
Seen:  swell from NW, 2 m, easing
Next:  recheck depth at the red buoy</pre><h2>Starting this week</h2><ul class="check"><li data-done="">Pick one project that changes hands often</li><li>Write an entry at every handover for two weeks</li></ul>`;

export default function RichTextEditorExample() {
  const [html, setHtml] = useState(sample);
  return <RichTextEditor label="The logbook habit" value={html} onChange={setHtml} />;
}
