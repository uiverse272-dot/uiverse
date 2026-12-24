<script setup lang="ts">
import { computed, h, ref, shallowRef, type VNodeRef } from "vue";
import { type Ask, fold, isLetter, messageOf, type Row, type SelectOption, type Shared, show, TICK, words } from "./select-dropdown";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import "./select-dropdown.css";

const { id, label, multi, options, load, onCreate, searching, clearable, picked, onPick, onRemember, close, typed, t } = defineProps<
  Pick<Shared, "label" | "load" | "onCreate"> & {
    id: string;
    multi: boolean;
    options: SelectOption[];
    searching: boolean;
    clearable: boolean;
    picked: string[];
    onPick: (values: string[]) => void;
    onRemember: (option: SelectOption) => void;
    close: () => void;
    /** the letter that opened it */ typed: string;
    t: typeof words;
  }
>();

let owner = null as HTMLElement | null;
let typing = { text: "", time: 0 };
const ask = shallowRef<Ask>({ query: searching ? typed : "", page: 0 });
const got = shallowRef<{ ask?: Ask; items: SelectOption[]; more?: boolean; error?: string }>({ items: [] });
const at = ref<number | null>(null);
const making = shallowRef<{ busy?: boolean; error?: string }>({});

const q = computed(() => ask.value.query.trim().replace(/\s+/g, " "));
const busy = computed(() => Boolean(load) && got.value.ask !== ask.value);
const problem = computed(() => (got.value.ask === ask.value ? got.value.error : undefined));
const matches = computed(() =>
  load ? (busy.value && !ask.value.page ? [] : got.value.items) : options.filter((o) => fold(`${o.label}\n${o.note ?? ""}`).includes(fold(q.value))),
);
const groups = computed(() =>
  [...new Set(matches.value.map((o) => o.group))].map((name) => ({ name, items: matches.value.filter((o) => o.group === name) })),
);
const free = computed(() => matches.value.filter((o) => !o.disabled));
const on = computed(() => free.value.filter((o) => picked.includes(o.value)).length);
const canMake = computed(() => onCreate && q.value && !busy.value && !options.concat(matches.value).some((o) => fold(o.label) === fold(q.value)));
const rows = computed<Row[]>(() => [
  ...(multi && !load && free.value.length > 1 ? [{ all: free.value }] : []),
  ...groups.value.flatMap((g) => g.items.map((option) => ({ option }))),
  ...(canMake.value ? [{ make: q.value }] : []),
]);
const usable = (r?: Row) => Boolean(r && !r.option?.disabled);
const starts = (r: Row, letters: string) => Boolean(letters && r.option && usable(r) && fold(r.option.label).startsWith(fold(letters)));
/* until someone moves: the letter typed on the button, else what is picked, else the first */
const guesses = computed(() => [
  (r: Row) => !searching && starts(r, typed),
  (r: Row) => !q.value && r.option && picked.includes(r.option.value),
  (r: Row) => usable(r) && !r.all,
]);
const active = computed(() => at.value ?? guesses.value.map((g) => rows.value.findIndex(g)).find((i) => i >= 0) ?? -1);
useEffect(() => {
  if (!load) return;
  const stop = new AbortController();
  const timer = setTimeout(
    async () => {
      try {
        const { items, more } = await load(ask.value.query.trim(), ask.value.page, stop.signal);
        if (!stop.signal.aborted) got.value = { ask: ask.value, more, items: ask.value.page ? [...got.value.items, ...items] : items };
      } catch (e) {
        if (!stop.signal.aborted) got.value = { ask: ask.value, items: ask.value.page ? got.value.items : [], error: messageOf(e) };
      }
    },
    ask.value.query && !ask.value.page ? 250 : 0,
  );
  return () => {
    clearTimeout(timer);
    stop.abort();
  };
}, [ask]);
useEffect(() => {
  owner?.focus({ preventScroll: true });
  owner?.closest(".uv-sel-pop")?.querySelector("[data-at]")?.scrollIntoView({ block: "nearest" });
});

const search = (query: string) => {
  ask.value = { query, page: 0 };
  at.value = null;
  making.value = {};
};
function move(i: number) {
  at.value = i;
  document.getElementById(`${id}-${i}`)?.scrollIntoView({ block: "nearest" });
}
function step(i: number, by: number) {
  do i += by;
  while (rows.value[i] && !usable(rows.value[i]));
  if (rows.value[i]) move(i);
}
async function choose(i: number) {
  const row = rows.value[i];
  if (!usable(row) || making.value.busy) return;
  at.value = i;
  if (row.all) {
    const values = row.all.map((o) => o.value),
      rest = picked.filter((v) => !values.includes(v));
    return onPick(on.value === values.length ? rest : [...rest, ...values]);
  }
  let option = row.option!;
  if (row.make) {
    making.value = { busy: true };
    try {
      option = await onCreate!(row.make);
    } catch (e) {
      making.value = { error: messageOf(e) };
      return;
    }
    if (!owner) return; /* closed while it was saving */
    search("");
  }
  const { value } = option;
  onRemember(option);
  onPick(!multi ? [value] : picked.includes(value) ? picked.filter((v) => v !== value) : [...picked, value]);
  if (!multi) close();
}
function onKeyDown(e: KeyboardEvent) {
  const { key } = e,
    by = { ArrowDown: 1, ArrowUp: -1 }[key];
  if (key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    return close();
  }
  if (e.isComposing || (e.target as Element).closest("button")) return;
  if (by) {
    e.preventDefault();
    step(active.value < 0 && by < 0 ? rows.value.length : active.value, by);
  } else if (key === "Enter" || (key === " " && !searching)) {
    e.preventDefault();
    choose(active.value);
  } else if (key === "Backspace" && multi && !ask.value.query) onPick(picked.slice(0, -1));
  else if (searching) return;
  else if (key === "Home" || key === "End") {
    e.preventDefault();
    if (key === "Home") step(-1, 1);
    else step(rows.value.length, -1);
  } else if (isLetter(e)) {
    const old = typing,
      text = (e.timeStamp - old.time < 600 ? old.text : "") + key,
      same = [...text].every((c) => c === key);
    typing = { text, time: e.timeStamp };
    /* the same letter again goes on to the next match */
    const from = same ? active.value + 1 : active.value,
      hit = rows.value.map((_, i) => (from + i) % rows.value.length).find((i) => starts(rows.value[i], same ? key : text));
    if (hit !== undefined) move(hit);
  }
}

const line = (i: number, icon: string, body: Rich, end: Rich, rest: Record<string, unknown>) =>
  h(
    "div",
    {
      key: i,
      id: `${id}-${i}`,
      class: "uv-sel-opt",
      role: "option",
      "aria-selected": "false",
      "data-at": i === active.value || undefined,
      ...rest,
      onPointermove: () => i !== active.value && usable(rows.value[i]) && (at.value = i),
      onClick: () => choose(i),
    },
    [h(Icon, { d: icon }), h("span", [h(RichText, { of: body })]), end ? h("b", [h(RichText, { of: end })]) : null],
  );
const option = (o: SelectOption) => {
  const from = q.value ? fold(o.label).indexOf(fold(q.value)) : -1,
    to = from + q.value.length;
  const name = from < 0 ? o.label : [o.label.slice(0, from), h("mark", [o.label.slice(from, to)]), o.label.slice(to)];
  return line(
    rows.value.findIndex((r) => r.option === o),
    TICK,
    [h(RichText, { of: name }), o.note ? h("small", [o.note]) : null],
    o.aside,
    { "aria-selected": picked.includes(o.value), "aria-disabled": o.disabled },
  );
};
const current = computed(() => (active.value < 0 ? undefined : `${id}-${active.value}`));
</script>

<template>
  <div class="uv-sel-pop" popover="manual" :ref="show as VNodeRef" @keydown="onKeyDown">
    <div v-if="searching" class="uv-sel-find">
      <Icon d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /><input
        :ref="
          (el: any) => {
            owner = el;
          }
        "
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        :aria-controls="`${id}-list`"
        :aria-activedescendant="current"
        :aria-label="`${t.search}: ${label}`"
        :placeholder="t.search"
        autocomplete="off"
        :spellcheck="false"
        :value="ask.query"
        @input="(e) => search((e.target as HTMLInputElement).value)"
      />
    </div>
    <div
      :ref="
        (el: any) => {
          if (!searching) owner = el;
        }
      "
      class="uv-sel-list"
      :id="`${id}-list`"
      role="listbox"
      :aria-label="label"
      :aria-busy="busy"
      :aria-multiselectable="multi || undefined"
      :tabindex="searching ? -1 : 0"
      :aria-activedescendant="searching ? undefined : current"
      @mousedown="(e) => e.preventDefault()"
      @scroll="
        (e) => {
          const el = e.currentTarget as HTMLElement;
          if (got.more && !busy && !problem && el.scrollTop + el.clientHeight > el.scrollHeight - 40) ask = { ...ask, page: ask.page + 1 };
        }
      "
    >
      <RichText
        v-if="rows[0]?.all"
        :of="
          () =>
            line(0, on && on < free.length ? 'M6 12h12' : TICK, t.all, `${on}/${free.length}`, {
              'data-some': on || undefined,
              'aria-selected': on === free.length,
            })
        "
      /><template v-for="g in groups" :key="g.name"
        ><div v-if="g.name" role="group" :aria-label="g.name">
          <b aria-hidden="true">{{ g.name }}</b><RichText v-for="o in g.items" :of="() => option(o)" />
        </div>
        <template v-else><RichText v-for="o in g.items" :of="() => option(o)" /></template></template
      ><RichText
        v-if="canMake"
        :of="
          () =>
            line(
              rows.length - 1,
              'M12 5v14M5 12h14',
              [t.create, ' “', q, '”', making.error ? h('small', { role: 'alert' }, [making.error]) : null],
              making.busy ? '…' : null,
              { 'data-make': '' },
            )
        "
      /><template v-if="busy"><div v-for="i in [0, 1, 2, 3]" :key="`wait${i}`" class="uv-sel-wait"></div></template>
    </div>
    <p v-if="problem" class="uv-sel-note" role="alert">
      {{ problem
      }}<button
        type="button"
        @click="
          () => {
            ask = { ...ask };
            owner?.focus();
          }
        "
      >
        {{ t.retry }}
      </button>
    </p>
    <span :class="busy || rows.length || problem ? 'uv-sel-sr' : 'uv-sel-note'" role="status">{{
      busy ? t.loading : rows.length || problem ? "" : `${t.none}${q ? ` “${q}”` : ""}`
    }}</span>
    <div v-if="multi || clearable" class="uv-sel-foot">
      <b v-if="multi" role="status">{{ picked.length }} {{ t.selected }}</b
      ><button
        type="button"
        @click="
          () => {
            onPick([]);
            if (multi) owner?.focus();
            else close();
          }
        "
      >
        {{ t.clear }}</button
      ><button v-if="multi" type="button" @click="close">{{ t.done }}</button>
    </div>
  </div>
</template>
