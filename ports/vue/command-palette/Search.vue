<script setup lang="ts">
import { computed, ref, useId, useTemplateRef } from "vue";
import { fuzzy } from "./command-palette";
import { RichText, type Rich } from "./rich";
import type { Command, CommandGroup } from "./types";
import { useEffect } from "./effect";
import "./command-palette.css";

const { groups, placeholder, empty, close } = defineProps<{
  groups: CommandGroup[];
  placeholder: string;
  empty?: (query: string) => Rich;
  close: () => void;
}>();

const id = useId();
const query = ref("");
const at = ref(0);
const input = useTemplateRef<HTMLInputElement>("input");
const list = useTemplateRef<HTMLDivElement>("list");
const q = computed(() => query.value.trim());
const found = computed(() =>
  groups
    .map((g) => ({
      name: g.name,
      items: g.items
        .flatMap((item) => {
          const m = fuzzy(item.label, q.value);
          return m ? [{ item, ...m }] : [];
        })
        .sort((a, b) => b.score - a.score),
    }))
    .filter((g) => g.items.length)
    .sort((a, b) => b.items[0].score - a.items[0].score),
);
const rows = computed(() => found.value.flatMap((g) => g.items));

useEffect(() => input.value?.focus());
useEffect(() => {
  list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
}, [at, q]);

/* closed first, so the command can move the focus or open something of its own */
const run = (c: Command) => {
  close();
  c.onSelect();
};

const onKeydown = (e: KeyboardEvent) => {
  const wasAt = at.value;

  const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (d) {
    e.preventDefault();
    if (rows.value.length) at.value = (wasAt + d + rows.value.length) % rows.value.length;
  } else if (e.key === "Enter" && rows.value[wasAt]) {
    e.preventDefault();
    run(rows.value[wasAt].item);
  }
};
const iOf = (row: { score: number; hits: number[]; item: Command }) => rows.value.indexOf(row);
</script>

<template>
  <div>
    <div class="uv-cmd-field">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg
      ><input
        ref="input"
        role="combobox"
        aria-expanded="true"
        :aria-controls="`${id}-list`"
        aria-autocomplete="list"
        :aria-label="placeholder"
        :aria-activedescendant="rows.length ? `${id}-${at}` : undefined"
        autocomplete="off"
        :spellcheck="false"
        :placeholder="placeholder"
        :value="query"
        @input="
          (e) => {
            query = (e.target as HTMLInputElement).value;
            at = 0;
          }
        "
        @keydown="onKeydown"
      /><kbd>esc</kbd>
    </div>
    <div class="uv-cmd-list" :id="`${id}-list`" role="listbox" aria-label="Results" ref="list">
      <div v-for="g in found" :key="g.name" role="group" :aria-label="g.name">
        <span aria-hidden="true">{{ g.name }}</span>
        <div
          v-for="row in g.items"
          :key="row.item.label"
          :id="`${id}-${iOf(row)}`"
          class="uv-cmd-item"
          role="option"
          :aria-selected="iOf(row) === at"
          @pointermove="iOf(row) !== at && (at = iOf(row))"
          @click="run(row.item)"
        >
          <i v-if="row.item.icon" aria-hidden="true"><RichText :of="row.item.icon" /></i
          ><span
            ><template v-if="row.hits.length"
              ><template v-for="(c, n) in [...row.item.label]" :key="n"
                ><mark v-if="row.hits.includes(n)">{{ c }}</mark
                ><template v-else>{{ c }}</template></template
              ></template
            ><template v-else>{{ row.item.label }}</template
            ><small v-if="row.item.note">{{ row.item.note }}</small></span
          >
          <div v-if="row.item.keys">
            <kbd v-for="k in row.item.keys" :key="k">{{ k }}</kbd>
          </div>
        </div>
      </div>
      <div v-if="!rows.length" class="uv-cmd-empty" role="status">
        <RichText v-if="empty?.(q) != null" :of="empty?.(q)" /><template v-else
          ><b>Nothing called “{{ q }}”</b>Try fewer letters.</template
        >
      </div>
    </div>
    <div class="uv-cmd-foot">
      <span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>↵</kbd> to open</span>
    </div>
  </div>
</template>
