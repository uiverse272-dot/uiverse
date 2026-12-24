<script setup lang="ts">
/**
 * Rich text editor. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <RichTextEditor label="Notes" :value="html" @change="(v) => (html = v)" />
 *
 * Select text for the toolbar, type / on an empty line for blocks, or use markdown: "# ", "- ", "[] ", "> ".
 * Whatever comes in (the value, a paste, a drop) and goes out is rebuilt from a short list of tags by `cleanHtml`,
 * so scripts, handlers and javascript: links never get through. A form can still be forged: clean the HTML
 * on your server too. The text appears once the page has loaded, because cleaning needs a browser. To show
 * saved HTML elsewhere, put it through `cleanHtml` and give its box the class `uv-rte-doc`.
 */
import { computed, h, ref, shallowRef, useId, useTemplateRef } from "vue";
import {
  allBlocks,
  type Bar,
  bare,
  type Block,
  type BlockKind,
  blockOf,
  bullets,
  caretTo,
  cleanHtml,
  editorText,
  elementOf,
  forEditing,
  HIGHLIGHT,
  insert,
  keepParagraph,
  KEYS,
  lineOf,
  nothing,
  part,
  place,
  run,
  select,
  selected,
  TAGS,
  tidyLink,
  wordsIn,
} from "./rich-text-editor";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import H from "./H.vue";
import Icon from "./Icon.vue";
import "./rich-text-editor.css";

const {
  value,
  defaultValue = "",
  onChange,
  label,
  name,
  height = "min(640px, 90dvh)",
  outline = true,
  blocks = allBlocks,
  text,
  status,
} = defineProps<{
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
  status?: Rich;
}>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const GLYPHS: Record<BlockKind, Rich> = {
  h1: () => h(H, { n: "1" }),
  h2: () => h(H, { n: "2" }),
  h3: () => h(H, { n: "3" }),
  ul: () => h(Icon, { d: `${bullets}M5 6.5h.01M5 12h.01M5 17.5h.01` }),
  ol: () => h(Icon, { d: `${bullets}M4 5l1.5-1v5M4 15h2.5l-2.5 4h2.5` }),
  check: () => h(Icon, { d: "M4 4h16v16H4zM8.5 12l2.5 2.5 4.5-5" }),
  hr: () => h(Icon, { d: "M4 12h16" }),
  code: () => h(Icon, { d: "m9 8-4 4 4 4M15 8l4 4-4 4" }),
  callout: () => h(Icon, { d: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 11v5.5M12 7.8v.1" }),
  quote: () =>
    h(Icon, { d: "M10 7H6a1.5 1.5 0 0 0-1.5 1.5V12H10zM10 12c0 3-1.5 5-4 5.5M19.5 7h-4A1.5 1.5 0 0 0 14 8.5V12h5.5zM19.5 12c0 3-1.5 5-4 5.5" }),
};
const t = computed(() => ({ ...editorText, ...text }));
const id = useId();
const doc = useTemplateRef<HTMLDivElement>("doc");
const page = useTemplateRef<HTMLDivElement>("page");
const bar = useTemplateRef<HTMLDivElement>("bar");
const menu = useTemplateRef<HTMLDivElement>("menu");
let last = null as string | null;
let quiet = null as Element | null;
let dragging = false;
const info = shallowRef(nothing);
const picked = ref(0);
const marks = shallowRef<Bar | null>(null);
const link = shallowRef<{ range: Range; href: string | null; bad: boolean } | null>(null);
const slash = shallowRef<{ q: string; i: number } | null>(null);
const here = ref(0);
const said = ref("");
const html = computed(() => value ?? defaultValue);
const options = computed(() =>
  slash.value ? blocks.filter((b) => `${b.title} ${b.words ?? ""} ${b.kind}`.toLowerCase().includes(slash.value!.q)) : [],
);

/* ---------- what the document says now ---------- */
function hint(root: HTMLElement) {
  const r = selected(root),
    empty = [...root.children].every((c) => c.tagName === "P" && bare(c)) ? root.firstElementChild : null;
  const line = r?.collapsed && document.activeElement === root ? lineOf(root, r) : empty;
  const on = line && line.parentElement === root && bare(line) && !line.querySelector("img, br + br") ? line : null;
  root.querySelectorAll("[data-hint]").forEach((n) => n !== on && n.removeAttribute("data-hint"));
  const words = !on ? "" : on.tagName === "P" ? t.value.hint : /^H\d$/.test(on.tagName) ? t.value.heading : "";
  if (on && words && on.getAttribute("data-hint") !== words) on.setAttribute("data-hint", words);
}
function follow(linking = link.value !== null) {
  const root = doc.value!;
  hint(root);
  if (linking) return;
  const r = selected(root),
    words = r && !r.collapsed ? r.toString() : "";
  picked.value = wordsIn(words);
  const inCode = r && [blockOf(root, r.startContainer, r.startOffset), blockOf(root, r.endContainer, r.endOffset)].every((b) => b?.tagName === "PRE");
  if (!r || !words.trim() || inCode || dragging) {
    if (!bar.value?.contains(document.activeElement)) marks.value = null;
  } else {
    const line = lineOf(root, r),
      { startContainer: c, startOffset: o } = r;
    /* a selection that starts at the very end of one piece of text really starts in the next */
    const from = elementOf(c.nodeType === 3 && o === c.textContent!.length && c.nextSibling ? c.nextSibling : c === root ? line : c);
    const colour = from.closest<HTMLElement>("[style*='background-color']");
    marks.value = {
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      link: Boolean(from.closest("a") ?? (from !== line && from.querySelector("a"))),
      mark: colour?.style.backgroundColor === HIGHLIGHT,
      tag: line.tagName,
      locked: /^(LI|PRE)$/.test(line.tagName),
    };
  }
  const line = r?.collapsed && document.activeElement === root ? lineOf(root, r) : null;
  const typed =
    line?.tagName === "P" && line.parentElement === root && !part(line, r!, "after").toString()
      ? /^\/([^/]*)$/.exec(line.textContent!.replace(/ /g, " "))
      : null;
  if (!typed) quiet = null;
  if (!typed || quiet === line) {
    slash.value = null;
    return;
  }
  const q = typed[1].trim().toLowerCase();
  slash.value = slash.value?.q === q ? slash.value : { q, i: 0 };
}
/* every change passes here: typing, undo, a tick, a new value */
function read() {
  const root = doc.value!;
  if (!root.firstElementChild) {
    const had = document.activeElement === root;
    root.replaceChildren();
    keepParagraph(root);
    if (had) caretTo(root.firstElementChild!);
  }
  keepParagraph(root);
  const now = cleanHtml(root.innerHTML);
  info.value = {
    html: now,
    words: wordsIn(root.innerText),
    undo: document.queryCommandEnabled("undo"),
    redo: document.queryCommandEnabled("redo"),
    heads: headings().map((h) => ({ level: h.tagName[1], text: h.textContent!.trim() })),
    tasks: root.querySelectorAll("ul.check > li").length,
    done: root.querySelectorAll("ul.check > li[data-done]").length,
  };
  if (now !== last) {
    last = now;
    onChange?.(now);
  }
  follow();
}
const headings = () => [...doc.value!.querySelectorAll<HTMLElement>(":scope > :is(h1, h2, h3)")].filter((h) => h.textContent!.trim());
useEffect(() => {
  const root = doc.value!;
  run("defaultParagraphSeparator", "p");
  const changes = new MutationObserver(() => ({ read, follow }).read());
  changes.observe(root, {
    childList: true,
    characterData: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-done", "href", "style", "class"],
  });
  const first = requestAnimationFrame(() => ({ read, follow }).read());
  const moved = () => {
    if (dragging) marks.value = null;
    else ({ read, follow }).follow();
  };
  const up = () => {
    if (dragging) {
      dragging = false;
      setTimeout(() => ({ read, follow }).follow());
    }
  };
  /* dropped HTML gets the same treatment as pasted HTML */
  const drop = (e: InputEvent) => {
    if (e.inputType === "insertFromDrop" && e.dataTransfer) {
      e.preventDefault();
      insert(root, e.dataTransfer);
    }
  };
  document.addEventListener("selectionchange", moved);
  addEventListener("pointerup", up);
  root.addEventListener("beforeinput", drop);
  return () => {
    cancelAnimationFrame(first);
    changes.disconnect();
    document.removeEventListener("selectionchange", moved);
    removeEventListener("pointerup", up);
    root.removeEventListener("beforeinput", drop);
  };
});
/* our own changes come back as the same HTML and are left alone, so the caret stays */
useEffect(() => {
  if (last !== null && html.value === last) return;
  const clean = cleanHtml(html.value);
  if (clean === last) return;
  last = clean;
  doc.value!.innerHTML = forEditing(clean) || "<p><br></p>";
}, [html]);

/* ---------- the two things that float ---------- */
const floating = computed(() => Boolean(marks.value || slash.value));
useEffect(() => {
  if (!floating.value) return;
  const root = doc.value!,
    rtl = getComputedStyle(root).direction === "rtl";
  const put = () => {
    const pop = bar.value ?? menu.value,
      r = link.value?.range ?? selected(root);
    if (!pop || !r) return;
    if (!pop.matches(":popover-open")) pop.showPopover();
    const first = [...r.getClientRects()].find((b) => b.width) ?? r.getBoundingClientRect(),
      line = lineOf(root, r).getBoundingClientRect();
    const box = bar.value ? (first.height ? first : line) : new DOMRect(line.left, first.top || line.top, line.width, first.height || line.height);
    place(pop, box, page.value!.getBoundingClientRect(), Boolean(bar.value), rtl);
  };
  put();
  addEventListener("scroll", put, true);
  addEventListener("resize", put);
  return () => {
    removeEventListener("scroll", put, true);
    removeEventListener("resize", put);
  };
}, [floating, marks, link, slash]);
useEffect(() => {
  menu.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
}, [slash]);

/* ---------- changing it: always through the browser's commands, so its undo knows ---------- */
function back() {
  const root = doc.value!,
    r = selected(root)?.cloneRange();
  root.focus({ preventScroll: true });
  if (r) select(r);
  return root;
}
function setBlock(kind: BlockKind) {
  const root = back(),
    tag = TAGS[kind];
  if (tag) run("formatBlock", tag);
  else if (kind === "hr") {
    run("insertHTML", "<hr><p><br></p>");
    const now = lineOf(root, selected(root)!);
    if (now.tagName === "HR") {
      keepParagraph(root);
      caretTo(now.nextElementSibling!);
    }
  } else {
    /* the browser's list command would put the list inside the paragraph, and a heading would keep it inside */
    if (lineOf(root, selected(root)!).tagName !== "P") run("formatBlock", "P");
    const line = lineOf(root, selected(root)!),
      all = document.createRange(),
      name = kind === "ol" ? "ol" : "ul";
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
  const root = back(),
    all = document.createRange();
  all.selectNodeContents(lineOf(root, selected(root)!));
  select(all);
  run("delete");
  setBlock(b.kind);
  slash.value = null;
  said.value = b.title;
}
function markdown() {
  const root = doc.value!,
    r = selected(root);
  if (!r?.collapsed) return;
  const line = lineOf(root, r);
  if (line.parentElement !== root || !/^(P|H[123])$/.test(line.tagName)) return;
  const before = part(line, r, "before"),
    typed = before.toString().replace(/[  ]$/, "").replace(/ /g, " ");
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
  if (next.tagName !== "P" || !bare(next)) {
    run("insertParagraph");
    caretTo(block.nextElementSibling!);
  }
}
function tick(li: Element) {
  const on = li.toggleAttribute("data-done");
  said.value = `${on ? t.value.done : t.value.notDone}: ${li.textContent}`;
}
function format(command: "bold" | "italic" | "mark") {
  back();
  run("styleWithCSS", String(command === "mark"));
  if (command === "mark") run("hiliteColor", marks.value?.mark ? "transparent" : HIGHLIGHT);
  else run(command);
  run("styleWithCSS", "false");
  follow();
}
function heading(tag: string) {
  back();
  run("formatBlock", marks.value?.tag === tag ? "P" : tag);
  follow();
}
function openLink() {
  const r = selected(doc.value!)!.cloneRange();
  const touching = [...doc.value!.querySelectorAll("a")].find(
    (a) => r.intersectsNode(a) && (a.contains(r.startContainer) || r.toString().includes(a.textContent!)),
  );
  link.value = { range: r, href: touching?.getAttribute("href") ?? null, bad: false };
}
function closeLink(command?: "createLink" | "unlink", url?: string) {
  const range = link.value!.range;
  doc.value!.focus({ preventScroll: true });
  select(range);
  if (command) run(command, url);
  link.value = null;
  follow(false);
}

function onKeyDown(e: KeyboardEvent) {
  if (e.isComposing) return;
  const root = doc.value!,
    mod = e.metaKey || e.ctrlKey,
    key = e.key.toLowerCase(),
    r = selected(root);
  if (!r) return;
  const line = lineOf(root, r),
    block = blockOf(root, r.startContainer, r.startOffset);
  const does = (work?: () => void) => {
    e.preventDefault();
    work?.();
  };
  if (slash.value) {
    const d = { arrowdown: 1, arrowup: -1 }[key];
    if (d)
      return does(
        () => options.value.length && (slash.value = { ...slash.value!, i: (slash.value!.i + d + options.value.length) % options.value.length }),
      );
    if ((key === "enter" || key === "tab") && options.value.length) return does(() => choose(options.value[slash.value!.i]));
    if (key === "escape")
      return does(() => {
        quiet = line;
        slash.value = null;
      });
  }
  if (marks.value) {
    if (key === "escape")
      return does(() => {
        r.collapse(false);
        select(r);
      });
    if (mod && key === "k") return does(openLink);
    if (mod && e.shiftKey && key === "h") return does(() => format("mark"));
    if (e.altKey && key === "f10") return does(() => bar.value?.querySelector("button")?.focus());
  }
  if (line.tagName === "LI") {
    if (mod && key === "enter" && line.closest("ul.check")) return does(() => tick(line));
    if (key === "tab" && (e.shiftKey ? line.parentElement !== block : line.previousElementSibling))
      return does(() => run(e.shiftKey ? "outdent" : "indent"));
  }
  if (!r.collapsed || line !== block) return;
  const after = part(block, r, "after").toString(),
    before = part(block, r, "before");
  if (key === "enter" && !e.shiftKey && !mod) {
    if (block.tagName === "PRE")
      return does(() => {
        const end = before.cloneContents().lastChild,
          blank = end?.nodeName === "BR" || end?.textContent?.endsWith("\n");
        if (after.trim() || (!blank && before.toString())) return run("insertLineBreak");
        if (blank) run("delete"); /* a second blank line at the end leaves the code */
        leave(root, block);
      });
    if (/^(BLOCKQUOTE|ASIDE)$/.test(block.tagName) && !after)
      return does(() => {
        if (bare(block)) run("formatBlock", "P");
        else leave(root, block);
      });
  }
  if (key === "backspace" && /^(H[123]|BLOCKQUOTE|ASIDE|PRE)$/.test(block.tagName) && !before.toString()) return does(() => run("formatBlock", "P"));
}

const button = (name: string, on: boolean, act: () => void, face: Rich, off = false) =>
  h("button", { type: "button", "aria-label": name, title: name, "aria-pressed": on, disabled: off, onClick: act }, [h(RichText, { of: face })]);
const spy = () => {
  const top = page.value!.getBoundingClientRect().top + 72,
    p = page.value!;
  const all = headings();
  here.value =
    p.scrollTop && p.scrollTop + p.clientHeight >= p.scrollHeight - 4
      ? all.length - 1
      : Math.max(0, all.filter((h) => h.getBoundingClientRect().top <= top).length - 1);
};
function jump(i: number) {
  const h = headings()[i],
    p = page.value!;
  p.scrollTo({
    top: h.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop - 28,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  doc.value!.focus({ preventScroll: true });
  caretTo(h, true);
}

const onPointerdown = (e: PointerEvent) => {
  dragging = true;
  const li = (e.target as Element).closest("ul.check > li"),
    box = li?.getBoundingClientRect();
  if (li && box && (getComputedStyle(li).direction === "rtl" ? box.right - e.clientX : e.clientX - box.left) < 26) {
    e.preventDefault();
    tick(li);
  }
};
const onFocusout = () => setTimeout(() => doc.value && { read, follow }.follow());
const onSubmit = (e: SubmitEvent) => {
  e.preventDefault();
  e.stopPropagation();
  const typed = String(new FormData(e.currentTarget as HTMLFormElement).get("url")).trim(),
    url = tidyLink(typed);
  if (url) closeLink("createLink", url);
  else if (!typed) closeLink(link.value!.href === null ? undefined : "unlink");
  else {
    link.value = { ...link.value!, bad: true };
    (e.currentTarget as HTMLFormElement).querySelector("input")!.focus();
  }
};
const onFocusout2 = (e: FocusEvent) => {
  /* going to another window to copy the address is fine */ if (
    document.hasFocus() &&
    !(e.currentTarget as HTMLFormElement).contains(e.relatedTarget as Element | null)
  ) {
    link.value = null;
    marks.value = null;
  }
};
const onKeydown = (e: KeyboardEvent) => {
  const all = [...(e.currentTarget as HTMLDivElement).querySelectorAll<HTMLElement>("button:enabled")],
    rtl = getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl";
  const d = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
  if (d) {
    e.preventDefault();
    all.at((all.indexOf(document.activeElement as HTMLElement) + d) % all.length)?.focus();
  }
  if (e.key === "Escape") {
    e.preventDefault();
    back();
  }
};
</script>

<template>
  <div class="uv-rte" :style="{ height: typeof height === 'number' ? `${height}px` : height }">
    <div class="uv-rte-mid" :data-outline="outline || undefined">
      <nav v-if="outline" class="uv-rte-outline" :aria-label="t.outline">
        <b aria-hidden="true">{{ t.outline }}</b
        ><template v-if="info.heads.length"
          ><button v-for="(h, i) in info.heads" :key="i" type="button" :data-l="h.level" :aria-current="i === here || undefined" @click="jump(i)">
            {{ h.text }}
          </button></template
        >
        <p v-else>{{ t.noOutline }}</p>
      </nav>
      <div class="uv-rte-page" ref="page" @scroll="spy">
        <div
          ref="doc"
          class="uv-rte-doc"
          contenteditable="true"
          role="textbox"
          aria-multiline="true"
          :aria-label="label"
          :aria-controls="slash ? `${id}-menu` : undefined"
          :aria-activedescendant="slash && options.length ? `${id}-${slash.i}` : undefined"
          @keydown="onKeyDown"
          @input="
            (e) => {
              const n = e as Event as InputEvent;
              if (n.inputType === 'insertText' && /^[  ]$/.test(n.data ?? '')) markdown();
            }
          "
          @paste="
            (e) => {
              e.preventDefault();
              insert(e.currentTarget as HTMLDivElement, e.clipboardData!);
            }
          "
          @pointerdown="onPointerdown"
          @click="
            (e) => {
              if ((e.target as Element).closest('a')) e.preventDefault();
            }
          "
          @focusin="follow()"
          @focusout="onFocusout"
        ></div>
      </div>
    </div>
    <div class="uv-rte-foot">
      <div @pointerdown="(e) => e.preventDefault()">
        <button
          type="button"
          :aria-label="t.undo"
          :title="t.undo"
          :disabled="!info.undo"
          @click="
            () => {
              back();
              run('undo');
            }
          "
        >
          <Icon d="M8.5 5 4 9.5 8.5 14M4 9.5h10a5.5 5.5 0 0 1 0 11h-3" /></button
        ><button
          type="button"
          :aria-label="t.redo"
          :title="t.redo"
          :disabled="!info.redo"
          @click="
            () => {
              back();
              run('redo');
            }
          "
        >
          <Icon d="M15.5 5 20 9.5 15.5 14M20 9.5H10a5.5 5.5 0 0 0 0 11h3" />
        </button>
      </div>
      <span>{{ t.words(info.words, picked) }}</span
      ><span v-if="info.words">{{ t.minutes(Math.ceil(info.words / 220)) }}</span
      ><span v-if="info.tasks">{{ t.tasks(info.done, info.tasks) }}</span
      ><span
        ><template v-if="status != null || $slots.status"
          ><slot name="status"><RichText :of="status" /></slot></template
        ><template v-else>{{ t.hint }}</template></span
      >
    </div>
    <input v-if="name" type="hidden" :name="name" :value="info.html" /><span class="uv-rte-vh" role="status">{{ said }}</span>
    <div v-if="marks" ref="bar" popover="manual" class="uv-rte-bar">
      <form
        v-if="link"
        @submit="onSubmit"
        @keydown="
          (e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closeLink();
            }
          }
        "
        @focusout="onFocusout2"
      >
        <input
          name="url"
          type="text"
          inputmode="url"
          :aria-label="t.address"
          :aria-invalid="link.bad"
          :aria-describedby="link.bad ? `${id}-bad` : undefined"
          :placeholder="t.paste"
          :defaultValue.prop="link.href ?? ''"
          autocomplete="off"
          :spellcheck="false"
          dir="ltr"
          v-autofocus
        /><button :aria-label="t.apply" :title="t.apply"><Icon d="m5 12.5 4.5 4.5L19 7.5" /></button
        ><button v-if="link.href !== null" type="button" :aria-label="t.remove" :title="t.remove" @click="closeLink('unlink')">
          <Icon d="M4.5 7h15M9.5 4h5M6.5 7l.8 13h9.4l.8-13" />
        </button>
      </form>
      <div v-else role="toolbar" :aria-label="t.bar" @pointerdown="(e) => e.preventDefault()" @keydown="onKeydown">
        <RichText :of="() => button(t.bold, marks!.bold, () => format('bold'), h('b', 'B'))" /><RichText
          :of="() => button(t.italic, marks!.italic, () => format('italic'), h('i', 'I'))"
        /><RichText
          :of="
            () =>
              button(
                t.link,
                marks!.link,
                openLink,
                h(Icon, { d: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1' }),
              )
          "
        /><RichText :of="() => button(t.mark, marks!.mark, () => format('mark'), h(Icon, { d: 'm14.5 4.5 5 5L11 18H6v-5zM12 7l5 5M4 21h16' }))" />
        <hr v-if="blocks.some((b) => /^h\d$/.test(b.kind))" />
        <template v-for="b in blocks" :key="b.kind"
          ><span v-if="/^h\d$/.test(b.kind)"
            ><RichText
              :of="() => button(b.title, marks!.tag === TAGS[b.kind], () => heading(TAGS[b.kind]!), h(H, { n: b.kind[1] }), marks!.locked)" /></span
        ></template>
      </div>
      <p v-if="link?.bad" :id="`${id}-bad`" role="alert">{{ t.badLink }}</p>
    </div>
    <div
      v-else-if="slash"
      ref="menu"
      popover="manual"
      class="uv-rte-menu"
      :id="`${id}-menu`"
      role="listbox"
      :aria-label="t.menu"
      @pointerdown="(e) => e.preventDefault()"
    >
      <div
        v-for="(b, i) in options"
        :key="b.kind"
        :id="`${id}-${i}`"
        role="option"
        :aria-selected="i === slash.i"
        class="uv-rte-opt"
        @pointermove="i !== slash.i && (slash = { ...slash!, i })"
        @click="choose(b)"
      >
        <i aria-hidden="true"><RichText :of="GLYPHS[b.kind]" /></i
        ><span
          ><b>{{ b.title }}</b
          ><small>{{ b.note }}</small></span
        ><kbd dir="ltr">{{ KEYS[b.kind][0] }}</kbd>
      </div>
      <p v-if="!options.length">{{ t.none }}</p>
    </div>
  </div>
</template>
