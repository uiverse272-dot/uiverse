<script setup lang="ts">
/**
 * Working spreadsheet. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   const sheet = ref<Sheet>({ cells: { A1: "8", B1: "12.5", C1: "=A1*B1" }, bold: [] });
 *   <MiniSheet title="Budget" :value="sheet" @change="(v) => (sheet = v)" />
 *
 * Formulas are read by a small parser, never run as code: + - * / ^, brackets, comparisons, "text", cells, $fixed cells,
 * ranges, and SUM AVG MIN MAX COUNT ROUND IF. Mistakes show as #LOOP, #DIV/0, #REF, #NAME, #VALUE, #NUM or #ERROR.
 * Arrows move, Shift selects, Enter or F2 edits, Ctrl D fills down. Copy takes results, not formulas.
 */
import { computed, shallowRef, useTemplateRef } from "vue";
import { box, evaluate, mean, nameOf, type Sheet, slide, spot, sum, type Value, words } from "./mini-sheet";
import { left } from "./left";
import { afterRender } from "./effect";
import "./mini-sheet.css";

const {
  value,
  onChange,
  title = "Spreadsheet",
  hint,
  columns = 6,
  rows = 14,
  start = "A1",
  fileName = "sheet.csv",
  locale = "en",
  labels,
} = defineProps<{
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
}>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const t = computed(() => ({ ...words, ...labels }));
const sel = shallowRef({ at: start, from: start });
const edit = shallowRef<{ text: string; bar?: boolean } | null>(null);
const past = shallowRef<Sheet[]>([]);
const table = useTemplateRef<HTMLTableElement>("table");
let hold = null as "select" | "fill" | null;
let touch = false;
let refocus = false;

const made = computed(() => value);
const cells = computed(() => made.value.cells);
const values = computed(() => evaluate(cells.value, columns, rows));
const area = computed(() => box(sel.value.from, sel.value.at));
const chosen = computed(() => area.value.flat());
const made2 = computed(() => spot(sel.value.at));
const x = computed(() => made2.value[0]);
const y = computed(() => made2.value[1]);
const show = (v: Value | undefined) =>
  v === undefined
    ? ""
    : typeof v === "object"
      ? v.error
      : typeof v === "boolean"
        ? v
          ? t.value.yes
          : t.value.no
        : typeof v === "string"
          ? v
          : new Intl.NumberFormat(
              locale,
              Number.isInteger(v)
                ? {}
                : Math.abs(v) < 0.01
                  ? { maximumSignificantDigits: 2 }
                  : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
            ).format(v);

const save = (next: Sheet) => {
  past.value = [...past.value.slice(-59), value];
  onChange(next);
};
const undo = () => {
  if (!past.value.length) return;
  onChange(past.value.at(-1)!);
  past.value = past.value.slice(0, -1);
};
function put(entries: [string, string][]) {
  const next = { ...cells.value };
  for (const [key, raw] of entries) {
    const text = raw.trim();
    if (text) next[key] = text;
    else delete next[key];
  }
  if (entries.some(([key]) => next[key] !== cells.value[key])) save({ ...value, cells: next });
}
const go = (nx: number, ny: number, stretch = false) => {
  const key = nameOf(Math.max(0, Math.min(columns - 1, nx)), Math.max(0, Math.min(rows - 1, ny)));
  refocus = true;
  sel.value = { at: key, from: stretch ? sel.value.from : key };
};
const finish = (keep: boolean) => {
  if (edit.value && keep) put([[sel.value.at, edit.value.text]]);
  edit.value = null;
};
const fill = (row: number) =>
  put(
    chosen.value.map((key) => {
      const [cx, cy] = spot(key);
      return [key, slide(cells.value[nameOf(cx, row)] ?? "", cy - row, rows)];
    }),
  );
const embolden = () => {
  const all = chosen.value.every((k) => value.bold.includes(k));
  save({ ...value, bold: all ? value.bold.filter((k) => !chosen.value.includes(k)) : [...new Set([...value.bold, ...chosen.value])] });
};

afterRender(() => {
  if (refocus && !edit.value) table.value?.querySelector<HTMLElement>("[data-at]")?.focus();
  refocus = false;
}, [sel, edit, past, () => value, () => title, () => hint, () => columns, () => rows, () => start, () => fileName, () => locale, () => labels]);

/* on the document: browsers do not agree on where a copy without selected text is sent */
afterRender(() => {
  const mine = () => !edit.value && document.activeElement?.closest("table") === table.value;
  const copy = (e: ClipboardEvent) => {
    if (!mine()) return;
    e.preventDefault();
    e.clipboardData?.setData(
      "text/plain",
      area.value
        .map((r) =>
          r
            .map((k) => {
              const v = values.value[k];
              return typeof v === "number" ? v : show(v);
            })
            .join("\t"),
        )
        .join("\n"),
    );
    if (e.type === "cut") put(chosen.value.map((k) => [k, ""]));
  };
  const paste = (e: ClipboardEvent) => {
    if (!mine()) return;
    e.preventDefault();
    const lines = (e.clipboardData?.getData("text") ?? "")
      .replace(/\r?\n$/, "")
      .split(/\r?\n/)
      .map((l) => l.split("\t"));
    const [left, top] = spot(chosen.value[0]);
    put(
      lines.flatMap((l, dy) =>
        l.flatMap((v, dx): [string, string][] => (left + dx < columns && top + dy < rows ? [[nameOf(left + dx, top + dy), v]] : [])),
      ),
    );
  };
  document.addEventListener("copy", copy);
  document.addEventListener("cut", copy);
  document.addEventListener("paste", paste);
  return () => {
    document.removeEventListener("copy", copy);
    document.removeEventListener("cut", copy);
    document.removeEventListener("paste", paste);
  };
}, [sel, edit, past, () => value, () => title, () => hint, () => columns, () => rows, () => start, () => fileName, () => locale, () => labels]);

function onKeyDown(e: KeyboardEvent) {
  const mod = e.metaKey || e.ctrlKey,
    key = e.key.toLowerCase(),
    flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1;
  if (edit.value) {
    if (e.isComposing || !["enter", "tab", "escape"].includes(key)) return;
    e.preventDefault();
    finish(key !== "escape");
    const back = e.shiftKey ? -1 : 1;
    return key === "enter" ? go(x.value, y.value + back) : key === "tab" ? go(x.value + back, y.value) : go(x.value, y.value);
  }
  const step = {
    arrowleft: [-flip, 0],
    arrowright: [flip, 0],
    arrowup: [0, -1],
    arrowdown: [0, 1],
    pageup: [0, -10],
    pagedown: [0, 10],
    home: [-columns, mod ? -rows : 0],
    end: [columns, mod ? rows : 0],
  }[key];
  if (step) go(x.value + step[0], y.value + step[1], e.shiftKey);
  else if (key === "enter" || key === "f2") edit.value = { text: cells.value[sel.value.at] ?? "" };
  else if (key === "delete" || key === "backspace") put(chosen.value.map((k) => [k, ""]));
  else if (mod && key === "z") undo();
  else if (mod && key === "b") embolden();
  else if (mod && key === "d") fill(spot(chosen.value[0])[1]);
  else if (mod && key === "a") {
    sel.value = { at: "A1", from: nameOf(columns - 1, rows - 1) };
    refocus = true;
  } else if (e.key.length === 1 && e.key !== " " && !mod && !e.altKey) edit.value = { text: e.key };
  else return;
  e.preventDefault();
}

const under = (e: PointerEvent) => document.elementFromPoint(e.clientX, e.clientY)?.closest("td")?.dataset.k ?? "";
function onPointerDown(e: PointerEvent) {
  const el = e.target as Element,
    key = el.closest("td")?.dataset.k;
  touch = e.pointerType !== "mouse";
  if (!key || e.button || el.tagName === "INPUT") return;
  const grab = el.tagName === "I";
  if (touch && !grab) return; /* a finger may be scrolling: wait for the tap */
  finish(true);
  if (!grab) go(...spot(key), e.shiftKey);
  else sel.value = { at: sel.value.at, from: sel.value.at };
  hold = grab ? "fill" : "select";
  (e.currentTarget as HTMLTableElement).setPointerCapture(e.pointerId);
}
function onPointerMove(e: PointerEvent) {
  const key = hold && under(e);
  if (!key) return;
  const [nx, ny] = spot(key);
  if (hold === "fill" ? ny !== y.value : key !== sel.value.at) go(hold === "fill" ? x.value : nx, ny, true);
}
function drop(done: boolean) {
  if (done && hold === "fill" && sel.value.at !== sel.value.from) fill(spot(sel.value.from)[1]);
  hold = null;
}

function download() {
  const all = box("A1", nameOf(columns - 1, rows - 1)),
    used = Math.max(0, ...all.map((r, i) => (r.some((k) => cells.value[k]) ? i + 1 : 0)));
  const quote = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const text = all
    .slice(0, used)
    .map((r) =>
      r
        .map((k) => {
          const v = values.value[k];
          return quote(typeof v === "number" ? String(v) : show(v));
        })
        .join(","),
    )
    .join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); /* the mark at the front makes Excel read it as UTF-8 */
  Object.assign(document.createElement("a"), { href: url, download: fileName }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* cells named by the formula being typed */
const inside = (k: string) => {
  const [cx, cy] = spot(k);
  return cx < columns && cy >= 0 && cy < rows;
};
const refs = computed(
  () =>
    new Set(
      edit.value?.text[0] === "="
        ? (
            edit.value.text
              .replace(/"[^"]*"|\$/g, "")
              .toUpperCase()
              .match(/\b[A-Z]\d+(:[A-Z]\d+)?\b/g) ?? []
          )
            .map((r) => r.split(":"))
            .filter((r) => r.every(inside))
            .flatMap(([a, b = a]) => box(a, b).flat())
        : [],
    ),
);
const picked = computed(() => chosen.value.map((k) => values.value[k]).filter((v): v is number => typeof v === "number"));
const status = computed(() =>
  picked.value.length > 1
    ? `${t.value.sum} ${show(sum(picked.value))}, ${t.value.average} ${show(mean(picked.value))}`
    : cells.value[sel.value.at]?.[0] === "="
      ? cells.value[sel.value.at]
      : "",
);

const vOf = (k: string) => values.value[k];
const activeOf = (k: string) => k === sel.value.at;
const kindOf = (k: string) =>
  [typeof vOf(k) === "number" && "number", cells.value[k]?.[0] === "=" && "formula", typeof vOf(k) === "object" && "error"].filter(Boolean).join(" ");
const onClick = (e: MouseEvent) => {
  const key = (e.target as Element).closest("td")?.dataset.k;
  if (!touch || !key || (e.target as Element).tagName === "INPUT") return;
  finish(true);
  if (key === sel.value.at && !edit.value) edit.value = { text: cells.value[sel.value.at] ?? "" }; /* a second tap edits */
  else go(...spot(key));
};
</script>

<template>
  <div class="uv-msht">
    <div class="uv-msht-top">
      <h2>{{ title }}</h2>
      <div>
        <button type="button" :aria-disabled="!past.length" @click="undo">{{ t.undo }}</button
        ><button type="button" :aria-label="t.bold" :aria-pressed="chosen.every((k) => value.bold.includes(k))" @click="embolden"><b>B</b></button
        ><button type="button" @click="download">{{ t.csv }}</button>
      </div>
    </div>
    <div class="uv-msht-fx">
      <output>{{ sel.at }}</output
      ><input
        :aria-label="`${t.formula} ${sel.at}`"
        dir="auto"
        :spellcheck="false"
        autocomplete="off"
        autocapitalize="off"
        :value="edit?.text ?? cells[sel.at] ?? ''"
        @input="(e) => (edit = { text: (e.target as HTMLInputElement).value, bar: true })"
        @focusout="left($event, () => finish(true))"
        @keydown="
          (e) => {
            if (edit) onKeyDown(e);
            else if (e.key === 'Enter' || e.key === 'Escape') {
              e.preventDefault();
              go(x, y);
            }
          }
        "
      />
    </div>
    <div class="uv-msht-wrap">
      <table
        ref="table"
        role="grid"
        :aria-label="title"
        aria-multiselectable="true"
        @keydown="onKeyDown"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="drop(true)"
        @pointercancel="drop(false)"
        @dblclick="
          (e) => {
            if (!edit && !(e.target as Element).closest('thead, th')) edit = { text: cells[sel.at] ?? '' };
          }
        "
        @click="onClick"
      >
        <thead>
          <tr>
            <td class="uv-msht-corner" aria-hidden="true"></td>
            <th v-for="(_, c) in columns" :key="c" scope="col" :data-on="c === x || undefined">{{ nameOf(c, 0)[0] }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, r) in box('A1', nameOf(columns - 1, rows - 1))" :key="r">
            <th scope="row" :data-on="r === y || undefined">{{ r + 1 }}</th>
            <td
              v-for="k in line"
              :key="k"
              class="uv-msht-cell"
              :data-k="k"
              :data-kind="kindOf(k) || undefined"
              :data-bold="value.bold.includes(k) || undefined"
              :data-ref="refs.has(k) || undefined"
              :data-at="activeOf(k) || undefined"
              :tabindex="activeOf(k) ? 0 : -1"
              :aria-selected="chosen.includes(k)"
            >
              <bdi>{{ activeOf(k) && edit?.bar ? edit.text : show(vOf(k)) }}</bdi
              ><input
                v-if="activeOf(k) && edit && !edit.bar"
                v-autofocus
                :aria-label="k"
                dir="auto"
                :spellcheck="false"
                autocomplete="off"
                autocapitalize="off"
                :value="edit.text"
                @input="(e) => (edit = { text: (e.target as HTMLInputElement).value })"
                @focusout="left($event, () => finish(true))"
                @focusin="
                  (e) =>
                    (e.target as HTMLInputElement).setSelectionRange(
                      (e.target as HTMLInputElement).value.length,
                      (e.target as HTMLInputElement).value.length,
                    )
                "
              /><i v-if="activeOf(k) && !edit"></i>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="uv-msht-foot">
      <span>{{ hint }}</span
      ><span aria-live="polite">{{ status }}</span>
    </div>
  </div>
</template>
