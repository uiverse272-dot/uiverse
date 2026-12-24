<script setup lang="ts">
/**
 * File tree. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FileTree label="Files" :files="[{ name: 'src', open: true, files: [{ name: 'page.tsx', badge: 'M' }] }]" @select="open" />
 *
 * Folders open with an animated height. Arrow keys move, Right and Left open and close, and typing
 * a letter jumps to the next name that starts with it, as in an editor.
 */
import { computed, h, ref, shallowRef, useTemplateRef, type VNode } from "vue";
import { flat, type Row, type TreeFile } from "./file-tree";
import { RichText } from "./rich";
import Icon from "./Icon.vue";
import "./file-tree.css";

const { files, label, selected, onSelect } = defineProps<{
  files: TreeFile[];
  label: string;
  /** the path that starts selected, such as "src/page.tsx" */ selected?: string;
  onSelect?: (path: string) => void;
}>();

const all = computed(() => flat(files));
const open = shallowRef(new Set(all.value.filter((r) => r.file.open).map((r) => r.path)));
const at = ref(selected ?? all.value[0]?.path);
const tree = useTemplateRef<HTMLUListElement>("tree");
/* a row shows when every folder above it is open */
const shown = computed(() =>
  all.value.filter((r) =>
    r.path
      .split("/")
      .slice(0, -1)
      .every((_, i, dirs) => open.value.has(dirs.slice(0, i + 1).join("/"))),
  ),
);
const entry = computed(() => (shown.value.some((r) => r.path === at.value) ? at.value : shown.value[0]?.path));
function toggle(path: string) {
  const next = new Set(open.value);
  if (!next.delete(path)) next.add(path);
  open.value = next;
}
function pick(row: Row) {
  at.value = row.path;
  if (row.file.files) toggle(row.path);
  else onSelect?.(row.path);
}
function onKeyDown(e: KeyboardEvent, row: Row) {
  const i = shown.value.findIndex((r) => r.path === row.path),
    isOpen = open.value.has(row.path);
  const go = (r?: Row) => {
    if (!r) return;
    at.value = r.path;
    tree.value!.querySelector<HTMLElement>(`[data-path="${CSS.escape(r.path)}"]`)?.focus();
  };
  const [out, into] = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
  if (e.key === "ArrowDown") go(shown.value[i + 1]);
  else if (e.key === "ArrowUp") go(shown.value[i - 1]);
  else if (e.key === "Home") go(shown.value[0]);
  else if (e.key === "End") go(shown.value[shown.value.length - 1]);
  else if (e.key === into && row.file.files) {
    if (isOpen) go(shown.value[i + 1]);
    else toggle(row.path);
  } else if (e.key === out) {
    if (isOpen) toggle(row.path);
    else go(shown.value.find((r) => r.path === row.parent));
  } else if (e.key === "Enter" || e.key === " ") pick(row);
  else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey)
    go([...shown.value.slice(i + 1), ...shown.value.slice(0, i)].find((r) => r.file.name.toLowerCase().startsWith(e.key.toLowerCase())));
  else return;
  e.preventDefault();
}
const branch = (parent: string): VNode[] =>
  all.value
    .filter((r) => r.parent === parent)
    .map((row) => {
      const { file, path, depth } = row,
        isOpen = open.value.has(path);
      return h("li", { key: path, role: "none" }, [
        h(
          "div",
          {
            class: "uv-tree-row",
            role: "treeitem",
            "data-path": path,
            style: { "--d": depth },
            "aria-level": depth + 1,
            "aria-selected": path === at.value,
            "aria-expanded": file.files ? isOpen : undefined,
            tabindex: path === entry.value ? 0 : -1,
            onClick: () => pick(row),
            onKeydown: (e: KeyboardEvent) => onKeyDown(e, row),
          },
          [
            h("svg", { class: "uv-tree-chev", viewBox: "0 0 12 12", "aria-hidden": "true" }, [
              file.files ? h("path", { d: "m4.5 2.5 3.5 3.5-3.5 3.5" }) : null,
            ]),
            h(Icon, { file: file }),
            h("span", [file.name]),
            file.badge ? h("small", { "data-new": file.badge === "A" || undefined }, [file.badge]) : null,
          ],
        ),
        file.files ? h("div", { class: "uv-tree-kids", "data-open": isOpen || undefined }, [h("ul", { role: "group" }, [branch(path)])]) : null,
      ]);
    });
</script>

<template>
  <ul class="uv-tree" role="tree" :aria-label="label" ref="tree">
    <RichText :of="() => branch('')" />
  </ul>
</template>
