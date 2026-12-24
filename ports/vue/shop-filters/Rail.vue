<script setup lang="ts" generic="T">
import { type CSSProperties } from "vue";
import { type Facet, pick, type RailProps, say, tally, valuesOf } from "./shop-filters";
import Icon from "./Icon.vue";
import PriceRange from "./PriceRange.vue";
import "./shop-filters.css";

const { items, rules, value, onChange, text } = defineProps<RailProps<T>>();

const pickedOf = (f: Facet<T>) => value.picked[f.key] ?? [];
const choiceOf = (f: Facet<T>) => (v: string) => ({
  n: tally(items, value, rules, f).get(v) ?? 0,
  on: pickedOf(f).includes(v),
  off: !tally(items, value, rules, f).get(v) && !pickedOf(f).includes(v),
  toggle: () => onChange(pick(value, f.key, v)),
});
const cOf = (f: Facet<T>) => choiceOf(f)("true");
const valuesOf2 = (f: Facet<T>) => f.values ?? [...new Set(items.flatMap((item) => valuesOf(f, item)))];
const cOf2 = (f: Facet<T>, v: string) => choiceOf(f)(v);
const cOf3 = (f: Facet<T>, v: string) => choiceOf(f)(v);
</script>

<template>
  <div class="uv-shop-rail" role="group" :aria-label="text.filters">
    <PriceRange v-if="rules.price" :items="items" :rules="rules" :value="value" @change="onChange" :text="text" :price="rules.price" /><template
      v-for="f in rules.facets"
      ><label v-if="f.look === 'switch'" class="uv-shop-group uv-shop-row uv-shop-switch"
        ><span>{{ f.label }}</span
        ><em>{{ cOf(f).n }}</em
        ><input type="checkbox" role="switch" :checked="cOf(f).on" :disabled="cOf(f).off" @change="cOf(f).toggle"
      /></label>
      <details v-else class="uv-shop-group" open>
        <summary>
          <Icon d="m6 9 6 6 6-6" />{{ f.label
          }}<span>{{ pickedOf(f).length > 2 ? say(text.chosen, { n: pickedOf(f).length }) : pickedOf(f).join(", ") }}</span>
        </summary>
        <div role="group" :aria-label="f.label">
          <div v-if="f.look === 'tiles' || f.look === 'swatches'" class="uv-shop-tiles" :data-swatches="f.look === 'swatches' || undefined">
            <button
              v-for="v in valuesOf2(f)"
              :key="v"
              type="button"
              :aria-pressed="cOf2(f, v).on"
              :disabled="cOf2(f, v).off"
              :title="f.colour ? v : undefined"
              :aria-label="`${v}, ${say(text.found, { n: cOf2(f, v).n })}`"
              :style="f.colour ? ({ '--c': f.colour(v) } as CSSProperties) : undefined"
              @click="cOf2(f, v).toggle"
            >
              <template v-if="!f.colour">{{ v }}</template>
            </button>
          </div>
          <template v-else
            ><label v-for="v in valuesOf2(f)" :key="v" class="uv-shop-row"
              ><input type="checkbox" :checked="cOf3(f, v).on" :disabled="cOf3(f, v).off" @change="cOf3(f, v).toggle" /><span>{{ v }}</span
              ><em>{{ cOf3(f, v).n }}</em></label
            ></template
          >
        </div>
      </details></template
    >
  </div>
</template>
