/* ---------- cleaning: nothing is copied over, every element is made anew ---------- */
export const GONE =
  "script, style, template, iframe, object, embed, svg, math, noscript, head, title, select, textarea, button, audio, video, canvas";

export const BLOCK =
  "address, article, aside, blockquote, center, dd, div, dl, dt, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, p, pre, section, table, tbody, td, th, thead, tr, ul";

export const LINES: Record<string, string> = {
  P: "p",
  H1: "h1",
  H2: "h2",
  H3: "h3",
  H4: "h3",
  H5: "h3",
  H6: "h3",
  BLOCKQUOTE: "blockquote",
  ASIDE: "aside",
};

export const MARKS: Record<string, string> = {
  B: "strong",
  STRONG: "strong",
  I: "em",
  EM: "em",
  U: "u",
  S: "s",
  STRIKE: "s",
  DEL: "s",
  CODE: "code",
  MARK: "mark",
};

export const HIGHLIGHT = "rgb(251, 238, 176)";

/* http, https, mailto, tel, or an address with no scheme at all */
export const SAFE_LINK = /^(?:(?:https?|mailto|tel):|[^:/?#\s]*(?:[/?#]|$))\S*$/i;

export function inline(from: Node, to: Element) {
  const make = (tag: string) => to.ownerDocument.createElement(tag);
  for (const node of from.childNodes) {
    if (node.nodeType === 3) to.append(node.textContent!);
    if (node.nodeType !== 1) continue;
    const el = node as HTMLElement;
    if (el.matches(GONE)) continue;
    if (el.tagName === "BR") {
      to.append(make("br"));
      continue;
    }
    if (/^[UO]L$/.test(el.tagName) && to.tagName === "LI") {
      to.append(list(el, to));
      continue;
    }
    if (el.matches(BLOCK) && to.textContent!.trim()) to.append(make("br"));
    const { fontWeight, fontStyle, backgroundColor } = el.style;
    const tags = new Set<string>();
    if (MARKS[el.tagName] && !(MARKS[el.tagName] === "strong" && /^(normal|400)$/.test(fontWeight))) tags.add(MARKS[el.tagName]);
    if (/^(bold|[6-9]00)$/.test(fontWeight)) tags.add("strong");
    if (fontStyle === "italic") tags.add("em");
    if (backgroundColor === HIGHLIGHT) tags.add("mark");
    let into = to;
    const href = el.tagName === "A" ? (el.getAttribute("href") ?? "").trim() : "";
    const wrap = (e: Element) => {
      into.append(e);
      into = e;
    };
    if (href && SAFE_LINK.test(href)) {
      const a = make("a");
      a.setAttribute("href", href);
      wrap(a);
    }
    for (const t of tags) if (!to.closest(t)) wrap(make(t));
    inline(el, into);
    if (into !== to && !into.childNodes.length) into.remove();
  }
}

export function list(from: Element, near: Element) {
  const make = (tag: string) => near.ownerDocument.createElement(tag);
  const out = make(from.tagName.toLowerCase()),
    check = from.tagName === "UL" && from.classList.contains("check");
  if (check) out.className = "check";
  for (const el of from.children) {
    /* a browser's own indent puts a list straight inside a list */
    if (/^[UO]L$/.test(el.tagName)) {
      if (!out.lastElementChild) out.append(make("li"));
      out.lastElementChild!.append(list(el, near));
      continue;
    }
    if (el.matches(GONE)) continue;
    const li = make("li");
    if (check && el.hasAttribute("data-done")) li.setAttribute("data-done", "");
    inline(el, li);
    out.append(li);
  }
  return out;
}

export function rebuild(from: Node, out: Element) {
  const make = (tag: string) => out.ownerDocument.createElement(tag);
  let line: Element | null = null; /* loose text gathers in one paragraph */
  for (const node of [...from.childNodes]) {
    const el = node.nodeType === 1 ? (node as HTMLElement) : null;
    if (el?.matches(GONE)) continue;
    if (!el || (!el.matches(BLOCK) && !el.querySelector(BLOCK))) {
      if (!line && (node.nodeType === 8 || !node.textContent!.trim())) continue;
      if (el?.tagName === "BR") {
        line = null;
        continue;
      }
      if (!line) out.append((line = make("p")));
      const holder = make("div");
      holder.append(node.cloneNode(true));
      inline(holder, line);
      continue;
    }
    line = null;
    if (el.tagName === "HR") out.append(make("hr"));
    else if (el.tagName === "PRE") {
      const pre = make("pre");
      el.querySelectorAll("br").forEach((b) => b.replaceWith("\n"));
      pre.textContent = el.textContent!.replace(/\n$/, "");
      out.append(pre);
    } else if (/^[UO]L$/.test(el.tagName)) {
      const l = list(el, out);
      if (l.childElementCount) out.append(l);
    } else if (LINES[el.tagName]) {
      const b = make(LINES[el.tagName]);
      inline(el, b);
      if (!b.textContent && !b.querySelector("br")) b.append(make("br"));
      out.append(b);
    } else rebuild(el, out);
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
export const forEditing = (html: string) =>
  html.replaceAll("<mark>", `<span style="background-color: ${HIGHLIGHT}">`).replaceAll("</mark>", "</span>");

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

export const KEYS: Record<BlockKind, string[]> = {
  h1: ["#"],
  h2: ["##"],
  h3: ["###"],
  ul: ["-", "*", "+"],
  ol: ["1."],
  check: ["[]", "[ ]", "[x]"],
  quote: [">"],
  hr: ["---"],
  code: ["```"],
  callout: ["!"],
};

export const TAGS: Partial<Record<BlockKind, string>> = { h1: "H1", h2: "H2", h3: "H3", quote: "BLOCKQUOTE", code: "PRE", callout: "ASIDE" };

export const bullets = "M10 6.5h10M10 12h10M10 17.5h10";

/** Every word the editor shows, apart from the names of the blocks. */
export const editorText = {
  hint: "Type / for blocks",
  none: "No block with that name. Press Esc to keep typing.",
  undo: "Undo",
  redo: "Redo",
  outline: "Outline",
  noOutline: "Headings you add will gather here.",
  bar: "Format selected text",
  bold: "Bold",
  italic: "Italic",
  link: "Link",
  mark: "Highlight",
  heading: "Heading",
  address: "Link address",
  paste: "Paste or type a link",
  apply: "Apply link",
  remove: "Remove link",
  badLink: "That doesn’t look like a link",
  menu: "Insert a block",
  done: "Done",
  notDone: "Not done",
  words: (n: number, picked: number) => (picked ? `${picked} of ${n} words` : n === 1 ? "1 word" : `${n} words`),
  minutes: (n: number) => `${n} min read`,
  tasks: (done: number, all: number) => `${done} of ${all} tasks`,
};

/* ---------- finding the caret ---------- */
export const elementOf = (n: Node) => (n.nodeType === 1 ? (n as Element) : n.parentElement!);

export const bare = (el: Element) => !el.textContent!.replace(/​/g, "");

export const wordsIn = (s: string) => (s.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’.-]*/gu) ?? []).length;

export const run = (command: string, value?: string) => document.execCommand(command, false, value);

export function select(range: Range) {
  const s = getSelection()!;
  s.removeAllRanges();
  s.addRange(range);
}

export function caretTo(el: Element, end = false) {
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(!end);
  select(r);
}

/* only when the selection is inside the document being edited */
export function selected(root: Element) {
  const s = getSelection();
  const r = s?.rangeCount ? s.getRangeAt(0) : null;
  return r && root.contains(r.commonAncestorContainer) ? r : null;
}

export function blockOf(root: Element, node: Node, offset = 0) {
  if (node === root) return (root.children[offset] ?? root.lastElementChild)!;
  let e = elementOf(node);
  while (e.parentElement !== root) e = e.parentElement!;
  return e;
}

export const lineOf = (root: Element, r: Range) => {
  const li = r.startContainer === root ? null : elementOf(r.startContainer).closest("li");
  return li && root.contains(li) ? li : blockOf(root, r.startContainer, r.startOffset);
};

export function part(line: Element, r: Range, side: "before" | "after") {
  const p = document.createRange();
  p.selectNodeContents(line);
  if (side === "before") p.setEnd(r.startContainer, r.startOffset);
  else p.setStart(r.endContainer, r.endOffset);
  return p;
}

/* there is always a paragraph to step out into */
export function keepParagraph(root: Element) {
  if (root.lastElementChild?.tagName !== "P") {
    const p = document.createElement("p");
    p.append(document.createElement("br"));
    root.append(p);
  }
}

export function tidyLink(v: string) {
  if (/^(https?:\/\/|mailto:|tel:|#|\/)\S+$/i.test(v)) return v;
  if (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(v)) return `https://${v}`;
  return /^[^\s@:]+@[^\s@:]+\.[^\s@:]+$/.test(v) ? `mailto:${v}` : null;
}

/* above the text if it fits there, below if not; hidden while the text is scrolled out of the page */
export function place(pop: HTMLElement, at: DOMRect, page: DOMRect, above: boolean, rtl: boolean) {
  const w = pop.offsetWidth,
    h = pop.offsetHeight,
    up = at.top - h - 8,
    down = at.bottom + 8;
  const top = above ? (up < Math.max(8, page.top) ? down : up) : down + h > innerHeight - 8 ? up : down;
  const left = above ? at.left + at.width / 2 - w / 2 : rtl ? at.right - w : at.left;
  pop.style.left = `${Math.round(Math.max(8, Math.min(left, innerWidth - w - 8)))}px`;
  pop.style.top = `${Math.round(Math.max(8, Math.min(top, innerHeight - h - 8)))}px`;
  pop.style.visibility = at.bottom < page.top || at.top > page.bottom ? "hidden" : "";
}

export type Bar = { bold: boolean; italic: boolean; mark: boolean; link: boolean; tag: string; locked: boolean };

export const nothing = { html: "", words: 0, heads: [] as { level: string; text: string }[], tasks: 0, done: 0, undo: false, redo: false };

/* pasted or dropped: blocks only where a block can go, otherwise the words */
export function insert(root: Element, data: DataTransfer) {
  const r = selected(root),
    plain = data.getData("text/plain"),
    rich = data.getData("text/html");
  if (!r) return;
  const line = lineOf(root, r),
    box = document.createElement("template");
  box.innerHTML = line.tagName === "PRE" || !rich ? "" : forEditing(cleanHtml(rich));
  const parts = box.content.children;
  if (parts.length === 1 && parts[0].tagName === "P") run("insertHTML", parts[0].innerHTML);
  else if (parts.length && line.tagName === "P") run("insertHTML", box.innerHTML);
  else if (plain && line.tagName === "PRE")
    run(
      "insertHTML",
      plain.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`),
    );
  else if (plain) run("insertText", plain);
}
