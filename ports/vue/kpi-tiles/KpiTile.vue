<script setup lang="ts">
/**
 * Number tiles. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <KpiTile label="Takings" :value="1586" prefix="£" :change="18" versus="on a usual Wednesday">
 *     <TrendPic :values="[7, 14, 19, 15, 22]" />
 *   </KpiTile>
 *
 * The digits roll when `value` changes. Pass `why` and the tile opens to explain itself. Use
 * `lowerIsBetter` where a rise is bad news.
 */
import { h, ref, useSlots } from "vue";
import { RichText } from "./rich";
import RollingNumber from "./RollingNumber.vue";
import "./kpi-tiles.css";

const {
  label,
  value,
  prefix,
  unit,
  change,
  versus,
  lowerIsBetter = false,
  why,
} = defineProps<{
  label: string;
  value: number;
  prefix?: string;
  unit?: string;
  /** percent, up or down */
  change?: number;
  /** what the change is measured against, or a note when there is no change to show */
  versus?: string;
  lowerIsBetter?: boolean;
  /** the back of the tile: a sentence, and a few rows behind the number */
  why?: { text: string; rows?: [string, string][] };
  /** the picture */
}>();

const slots = useSlots();
const open = ref(false);
const inside = () => [
  h("span", { class: "uv-kpi-label" }, [label]),
  h(RollingNumber, { value: value, prefix: prefix, unit: unit }),
  h("span", { class: "uv-kpi-diff" }, [
    change === undefined
      ? null
      : h("b", { "data-bad": change > 0 === lowerIsBetter || undefined }, [
          h("span", { "aria-hidden": "true" }, [change > 0 ? "▲" : "▼"]),
          " ",
          h("span", { class: "uv-kpi-sr" }, [change > 0 ? "up" : "down"]),
          Math.abs(change),
          "%",
        ]),
    " ",
    versus,
  ]),
  h("span", { class: "uv-kpi-pic", "aria-hidden": "true" }, slots.default?.()),
  why ? h("span", { class: "uv-kpi-why" }, [h("strong", [why.text]), why.rows!.map(([a, b]) => h("span", { key: a }, [a, h("b", [b])]))]) : null,
];
</script>

<template>
  <div v-if="!why" class="uv-kpi"><RichText :of="inside" /></div>
  <button
    v-else
    type="button"
    class="uv-kpi"
    :aria-expanded="open"
    @click="open = !open"
    @focusout="open = false"
    @keydown="(e) => e.key === 'Escape' && (open = false)"
  >
    <RichText :of="inside" />
  </button>
</template>
