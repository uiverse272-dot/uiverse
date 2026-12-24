<script setup lang="ts">
/**
 * JSON explorer. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <JsonViewer :data="response" />
 *   <JsonViewer :data="data" @change="(v) => (data = v)" :folded="['$.boats[1]']" />
 *
 * Fold branches, search keys and values, click a value to copy its path. Listen to `change` to allow
 * editing: bad JSON says which line broke and never reaches you.
 */
import { computed, ref, shallowRef, useTemplateRef } from "vue";
import { branches, type Json, kindOf, matches, type Row, rowsOf, whereBroken } from "./json-viewer";
import Lit from "./Lit.vue";
import Value from "./Value.vue";
import "./json-viewer.css";

const {
  data,
  onChange,
  folded: first = [],
  label = "JSON",
} = defineProps<{
  data: Json;
  onChange?: (data: Json) => void;
  /** paths that start folded, such as "$.items[0]" */ folded?: string[];
  label?: string;
}>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLTextAreaElement, { value = true }) => {
    if (value !== false) (el.setSelectionRange(0, 0), el.focus());
  },
};

const folded = shallowRef(new Set(first));
const query = ref("");
const at = ref("$");
const copied = ref("");
const draft = ref<string | null>(null);
const tree = useTemplateRef<HTMLDivElement>("tree");

const q = computed(() => query.value.trim().toLowerCase());
const rows = computed(() => rowsOf(data, folded.value, q.value));
const active = computed(() => rows.value.find((r) => r.path === at.value) ?? rows.value[0]);
const all = computed(() => branches(data));
const allFolded = computed(() => all.value.length > 0 && all.value.every((p) => folded.value.has(p)));
const error = computed(() => {
  let error = "";
  if (draft.value !== null)
    try {
      JSON.parse(draft.value);
    } catch {
      error = `Something's off at ${whereBroken(draft.value)}`;
    }
  return error;
});

function flip(path: string) {
  const next = new Set(folded.value);
  if (!next.delete(path)) next.add(path);
  folded.value = next;
}
async function press(row: Row) {
  at.value = row.path;
  if (row.kids) return flip(row.path);
  await navigator.clipboard.writeText(row.path);
  copied.value = row.path;
}
function onKeyDown(e: KeyboardEvent, i: number) {
  const row = rows.value[i];
  const to = (n: number) => {
    e.preventDefault();
    (tree.value!.children[Math.max(0, Math.min(rows.value.length - 1, n))] as HTMLElement).focus();
  };
  if (e.key === "ArrowDown") to(i + 1);
  else if (e.key === "ArrowUp") to(i - 1);
  else if (e.key === "Home") to(0);
  else if (e.key === "End") to(rows.value.length - 1);
  else if (e.key === "ArrowRight" && row.kids) {
    if (row.open) to(i + 1);
    else {
      e.preventDefault();
      flip(row.path);
    }
  } else if (e.key === "ArrowLeft") {
    if (row.open) {
      e.preventDefault();
      flip(row.path);
    } else
      to(
        rows.value.indexOf(
          rows.value
            .slice(0, i)
            .filter((r) => r.depth < row.depth)
            .at(-1)!,
        ),
      );
  }
}
function edit() {
  if (draft.value === null) {
    draft.value = JSON.stringify(data, null, 2);
    return;
  }
  if (error.value) return;
  onChange!(JSON.parse(draft.value));
  folded.value = new Set();
  draft.value = null;
}
</script>

<template>
  <div class="uv-json" dir="ltr">
    <div class="uv-json-bar">
      <input
        type="search"
        placeholder="Find a key or value"
        aria-label="Find a key or value"
        :value="query"
        :disabled="draft !== null"
        @input="(e) => (query = (e.target as HTMLInputElement).value)"
      /><span v-if="q" role="status">{{ rows.filter((r) => matches(q, r.key, r.value)).length }} found</span
      ><button type="button" :disabled="draft !== null" @click="folded = new Set(allFolded ? [] : all)">
        {{ allFolded ? "Open all" : "Fold all" }}</button
      ><button v-if="onChange" type="button" :aria-pressed="draft !== null" @click="edit">{{ draft === null ? "Edit" : "Done" }}</button>
    </div>
    <div v-if="draft === null" class="uv-json-tree" role="tree" :aria-label="label" ref="tree">
      <button
        v-for="(r, i) in rows"
        :key="r.path"
        type="button"
        class="uv-json-row"
        role="treeitem"
        :aria-selected="r === active"
        :aria-level="r.depth + 1"
        :aria-expanded="r.kids ? r.open : undefined"
        :tabindex="r === active ? 0 : -1"
        :style="{ '--d': r.depth }"
        @click="press(r)"
        @focusin="at = r.path"
        @pointerenter="at = r.path"
        @keydown="(e) => onKeyDown(e, i)"
      >
        <i aria-hidden="true"
          ><template v-if="r.kids">{{ "›" }}</template></i
        ><b><Lit :text="r.key" :q="/^\d+$/.test(r.key) ? '' : q" /></b><Value :row="r" :q="q" />
      </button>
    </div>
    <textarea
      v-else
      :aria-label="`${label} source`"
      :spellcheck="false"
      v-autofocus
      :value="draft"
      @input="(e) => (draft = (e.target as HTMLTextAreaElement).value)"
    ></textarea>
    <div class="uv-json-foot">
      <span :data-bad="error ? '' : undefined" :role="error ? 'alert' : undefined">{{
        draft === null ? active.path : error || "Valid JSON"
      }}</span><span role="status">{{
        draft !== null ? `${draft.length} characters` : copied === active.path ? "path copied" : kindOf(active.value)
      }}</span>
    </div>
  </div>
</template>
