<script setup lang="ts" generic="T extends { id: string | number }">
/**
 * Shop filters. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   const filters = ref(NO_FILTERS);
 *   <ShopFilters :items="products" :facets="[{ key: 'size', label: 'Size', look: 'tiles', of: (p) => p.sizes }]"
 *     :value="filters" @change="(v) => (filters = v)" :render-item="(p) => h(ProductCard, p)" />
 *
 * `value` is plain data, so it can live in the URL. Choices inside one facet widen the results and
 * facets narrow each other; every count says what you would get by picking it, and a choice that
 * leads nowhere switches itself off. In a narrow container the rail becomes a sheet behind a button.
 */
import { computed, ref, useTemplateRef } from "vue";
import { type Facet, type Filters, NO_FILTERS, passes, pick, type Price, say, type Sort, type Text, TEXT } from "./shop-filters";
import type { Rich } from "./rich";
import { afterRender } from "./effect";
import Grid from "./Grid.vue";
import Icon from "./Icon.vue";
import Rail from "./Rail.vue";
import Sheet from "./Sheet.vue";
import "./shop-filters.css";

const { items, facets, price, value, onChange, renderItem, sorts, title, text } = defineProps<{
  items: T[];
  facets: Facet<T>[];
  price?: Price<T>;
  value: Filters;
  onChange: (value: Filters) => void;
  /** also gets the filters, so a card can show the colour that was asked for */
  renderItem: (item: T, value: Filters) => Rich;
  /** the first is the order you start with; without `compare` it is the order of `items` */
  sorts?: Sort<T>[];
  title: string;
  /** any of the words, to translate or reword */
  text?: Partial<Text>;
}>();

const t = computed(() => ({ ...TEXT, ...text }));
const rules = computed(() => ({ facets, price }));
const sort = ref(0);
const sheet = ref(false);
const main = useTemplateRef<HTMLDivElement>("main");
const chips = useTemplateRef<HTMLDivElement>("chips");
let refocus = null as number | null;

const found = computed(() => items.filter((item) => passes(item, value, rules.value)));
const compare = computed(() => sorts?.[sort.value]?.compare);
const list = computed(() => (compare.value ? [...found.value].sort(compare.value) : found.value));
const chosen = computed(() => [
  ...facets.flatMap((f) =>
    (value.picked[f.key] ?? []).map((v) => ({
      key: `${f.key} ${v}`,
      label: f.look === "switch" ? f.label : v,
      colour: f.colour?.(v),
      without: pick(value, f.key, v),
    })),
  ),
  ...(price && value.price
    ? [{ key: "price", label: value.price.map((n) => price.unit + n).join("–"), colour: undefined, without: { ...value, price: undefined } }]
    : []),
]);
/* nothing left: find the one choice that is in the way the most */
const blocker = computed(() =>
  list.value.length
    ? undefined
    : chosen.value.map((c) => ({ ...c, n: items.filter((item) => passes(item, c.without, rules.value)).length })).sort((a, b) => b.n - a.n)[0],
);

/* a chip that was pressed is gone: go on to the next one, or to the results */
afterRender(() => {
  if (refocus === null) return;
  const left = chips.value!.querySelectorAll<HTMLElement>("[data-chip]");
  (left[Math.min(refocus, left.length - 1)] ?? main.value!).focus({ preventScroll: true });
  refocus = null;
}, [sort, sheet, () => items, () => facets, () => price, () => value, () => sorts, () => title, () => text]);
const change = (next: Filters, focusAt: number) => {
  refocus = focusAt;
  onChange(next);
};
</script>

<template>
  <section class="uv-shop" :aria-label="title">
    <div class="uv-shop-in">
      <Rail :items="items" :rules="rules" :value="value" @change="onChange" :text="t" />
      <div class="uv-shop-main" ref="main" :tabindex="-1">
        <div class="uv-shop-head">
          <h2>{{ title }}</h2>
          <p role="status">{{ say(t.count, { n: list.length, all: items.length }) }}</p>
        </div>
        <div class="uv-shop-tools">
          <button type="button" class="uv-shop-open" aria-haspopup="dialog" @click="sheet = true">
            {{ t.filters }}<template v-if="chosen.length">{{ ` (${chosen.length})` }}</template>
          </button>
          <div class="uv-shop-chips" ref="chips">
            <button
              v-for="(c, i) in chosen"
              :key="c.key"
              type="button"
              data-chip="true"
              class="uv-shop-chip"
              :aria-label="say(t.remove, { label: c.label })"
              @click="change(c.without, i)"
            >
              <i v-if="c.colour" :style="{ '--c': c.colour }"></i><bdi>{{ c.label }}</bdi
              ><Icon d="M6 6l12 12M18 6 6 18" /></button
            ><button v-if="chosen.length" type="button" class="uv-shop-clear" @click="change(NO_FILTERS, 0)">{{ t.clear }}</button>
          </div>
          <label v-if="sorts" class="uv-shop-sort"
            >{{ t.sort
            }}<select :value="sort" @change="(e) => (sort = Number((e.target as HTMLSelectElement).value))">
              <option v-for="(s, i) in sorts" :key="s.label" :value="i">{{ s.label }}</option>
            </select></label
          >
        </div>
        <Grid :list="list" :render="(item) => renderItem(item, value)" />
        <div v-if="!list.length" class="uv-shop-none">
          <b>{{ t.none }}</b
          ><template v-if="blocker"
            ><p>{{ say(t.why, { label: blocker.label, n: blocker.n }) }}</p>
            <button type="button" class="uv-shop-go" @click="change(blocker.without, 0)">
              {{ say(t.remove, { label: blocker.label }) }}
            </button></template
          >
        </div>
      </div>
    </div>
    <Sheet v-if="sheet" :text="t" :count="list.length" @clear="chosen.length ? () => onChange(NO_FILTERS) : undefined" @close="sheet = false"
      ><Rail :items="items" :rules="rules" :value="value" @change="onChange" :text="t"
    /></Sheet>
  </section>
</template>
