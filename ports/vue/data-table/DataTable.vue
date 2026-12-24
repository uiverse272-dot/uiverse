<script setup lang="ts" generic="T">
/**
 * Data table. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DataTable label="Customers" :rows="rows" :get-id="(r) => r.id" :columns="[
 *     { key: 'name', label: 'Customer', value: (r) => r.name },
 *     { key: 'mrr', label: 'MRR', value: (r) => r.mrr, render: (r) => `$${r.mrr}`, align: 'end' },
 *   ]" />
 *
 * Search, sorting, pages and row selection (shift-click takes a range). `value` is what a column
 * sorts and searches by; `render` is what it shows. `actions` fills the bar that appears once rows
 * are picked. Set --uv-accent on a parent to recolour it.
 */
import { computed, ref, shallowRef } from "vue";
import { RichText, type Rich } from "./rich";
import type { Column } from "./types";
import Tick from "./Tick.vue";
import "./data-table.css";

const {
  rows,
  columns,
  getId,
  label,
  pageSize = 8,
  actions,
  toolbar,
  sort: first,
} = defineProps<{
  rows: T[];
  columns: Column<T>[];
  getId: (row: T) => string;
  label: string;
  pageSize?: number;
  /** what you can do with the picked rows; leave it out for a table without checkboxes */
  actions?: (ids: string[], clear: () => void) => Rich;
  /** beside the search, such as filters or an Add button */
  toolbar?: Rich;
  sort?: { key: string; down?: boolean };
}>();

const query = ref("");
const sort = shallowRef(first ?? null);
const page = ref(0);
const picked = shallowRef<string[]>([]);
let from = null as string | null;

const q = computed(() => query.value.trim().toLowerCase());
const found = computed(() => {
  const found = q.value ? rows.filter((r) => columns.some((c) => String(c.value(r)).toLowerCase().includes(q.value))) : [...rows];
  if (by.value) {
    found.sort((a, b) => {
      const x = by.value!.value(a),
        y = by.value!.value(b);
      const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort.value!.down ? -d : d;
    });
  }
  return found;
});
const by = computed(() => columns.find((c) => c.key === sort.value?.key));
const pages = computed(() => Math.max(1, Math.ceil(found.value.length / pageSize)));
const at = computed(() => Math.min(page.value, pages.value - 1));
const shown = computed(() => found.value.slice(at.value * pageSize, (at.value + 1) * pageSize));
const ids = computed(() => shown.value.map(getId));
const chosen = computed(() => rows.map(getId).filter((id) => picked.value.includes(id)));
const here = computed(() => ids.value.filter((id) => chosen.value.includes(id)).length);

function pick(id: string, shift: boolean) {
  const on = !chosen.value.includes(id);
  const a = shift && from ? ids.value.indexOf(from) : -1,
    b = ids.value.indexOf(id);
  const range = a < 0 ? [id] : ids.value.slice(Math.min(a, b), Math.max(a, b) + 1);
  from = id;
  picked.value = on ? [...new Set([...chosen.value, ...range])] : chosen.value.filter((x) => !range.includes(x));
}

const idOf = (r: number) => ids.value[r];
const onOf = (r: number) => chosen.value.includes(idOf(r));
const endOf = (c: Column<T>) => c.align === "end" || undefined;
</script>

<template>
  <div class="uv-table">
    <div class="uv-table-tools">
      <div v-if="actions && chosen.length" class="uv-table-picked">
        <b role="status">{{ chosen.length }} selected</b><RichText :of="actions(chosen, () => (picked = []))" /><button
          type="button"
          class="uv-table-btn"
          @click="picked = []"
        >
          Clear
        </button>
      </div>
      <template v-else
        ><input
          type="search"
          placeholder="Search"
          :aria-label="`Search ${label.toLowerCase()}`"
          :value="query"
          @input="
            (e) => {
              query = (e.target as HTMLInputElement).value;
              page = 0;
            }
          " /><slot name="toolbar"><RichText :of="toolbar" /></slot
      ></template>
    </div>
    <div class="uv-table-scroll" :tabindex="0" role="region" :aria-label="label">
      <table :aria-label="label">
        <thead>
          <tr>
            <th v-if="actions" class="uv-table-check">
              <Tick
                label="Select this page"
                :on="here > 0 && here === ids.length"
                :some="here > 0 && here < ids.length"
                @change="picked = here === ids.length ? chosen.filter((id) => !ids.includes(id)) : [...new Set([...chosen, ...ids])]"
              />
            </th>
            <th
              v-for="c in columns"
              :key="c.key"
              scope="col"
              :data-end="c.align === 'end' || undefined"
              :aria-sort="sort?.key === c.key ? (sort!.down ? 'descending' : 'ascending') : undefined"
            >
              <button
                type="button"
                class="uv-table-sort"
                @click="
                  () => {
                    sort = { key: c.key, down: sort?.key === c.key && !sort!.down };
                    page = 0;
                  }
                "
              >
                {{ c.label }}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" /></svg>
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, r) in shown" :key="idOf(r)" :aria-selected="actions ? onOf(r) : undefined">
            <td v-if="actions" class="uv-table-check">
              <Tick :label="`Select ${columns[0].value(row)}`" :on="onOf(r)" @change="(shift) => pick(idOf(r), shift)" />
            </td>
            <template v-for="(c, i) in columns" :key="c.key"
              ><td v-if="i" :data-end="endOf(c)"><RichText :of="c.render ? c.render(row) : c.value(row)" /></td>
              <th v-else scope="row" :data-end="endOf(c)"><RichText :of="c.render ? c.render(row) : c.value(row)" /></th
            ></template>
          </tr>
          <tr v-if="!shown.length">
            <td class="uv-table-none" :colspan="columns.length + 1">{{ q ? `Nothing matches “${query.trim()}”.` : "Nothing here yet." }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="uv-table-foot">
      <span role="status">{{ found.length ? `${at * pageSize + 1}–${at * pageSize + shown.length} of ${found.length}` : "0 results" }}</span>
      <div>
        <button type="button" :disabled="at === 0" @click="page = at - 1">Previous</button
        ><button type="button" :disabled="at >= pages - 1" @click="page = at + 1">Next</button>
      </div>
    </div>
  </div>
</template>
