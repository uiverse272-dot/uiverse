<script setup lang="ts" generic="T">
import { computed, useTemplateRef } from "vue";
import { BARS, passes, type Price, type RailProps, spread } from "./shop-filters";
import { vHold } from "./hold";
import Amount from "./Amount.vue";
import Icon from "./Icon.vue";
import "./shop-filters.css";

const { items, rules, value, onChange, text, price } = defineProps<RailProps<T> & { price: Price<T> }>();

const made = computed(() => price);
const min = computed(() => made.value.min);
const max = computed(() => made.value.max);
const step = computed(() => made.value.step ?? 5);
const unit = computed(() => made.value.unit);
const made2 = computed(() => value.price ?? [min.value, max.value]);
const low = computed(() => made2.value[0]);
const high = computed(() => made2.value[1]);
const strip = useTemplateRef<HTMLDivElement>("strip");
let held = null as 0 | 1 | null;
const bars = computed(() => spread(items.filter((i) => passes(i, value, rules, "price")).map(price.of), min.value, max.value));
const peak = computed(() => Math.max(1, ...spread(items.map(price.of), min.value, max.value)));
const share = (n: number) => ((n - min.value) / (max.value - min.value)) * 100;

function set(a: number, b: number) {
  if (a !== low.value || b !== high.value) onChange({ ...value, price: a <= min.value && b >= max.value ? undefined : [a, b] });
}
/** Moves one handle, and stops it a step short of the other. */
function move(end: 0 | 1, n: number) {
  const to = Math.max(min.value, Math.min(max.value, min.value + Math.round((n - min.value) / step.value) * step.value));
  if (end) set(low.value, Math.max(to, low.value + step.value));
  else set(Math.min(to, high.value - step.value), high.value);
}
function follow(e: PointerEvent) {
  if (e.type === "pointermove" && held === null) return;
  const box = (e.currentTarget as HTMLDivElement).getBoundingClientRect(),
    rtl = getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl";
  const n = min.value + ((rtl ? box.right - e.clientX : e.clientX - box.left) / box.width) * (max.value - min.value);
  if (e.type === "pointerdown") {
    if (e.button) return;
    e.preventDefault();
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    held = Math.abs(n - low.value) < Math.abs(n - high.value) || (low.value === high.value && n < low.value) ? 0 : 1;
    strip.value!.querySelectorAll("input")[held].focus({ preventScroll: true });
  }
  move(held!, n);
}
const drop = () => {
  held = null;
};
</script>

<template>
  <details class="uv-shop-group" open>
    <summary>
      <Icon d="m6 9 6 6 6-6" />{{ text.price
      }}<span
        ><bdi v-if="value.price">{{ `${unit}${low}–${unit}${high}` }}</bdi></span
      >
    </summary>
    <div role="group" :aria-label="text.price">
      <div class="uv-shop-range" ref="strip" @pointerdown="follow" @pointermove="follow" @pointerup="drop" @pointercancel="drop">
        <div class="uv-shop-bars" aria-hidden="true">
          <i
            v-for="(n, i) in bars"
            :key="i"
            :data-in="(min + ((i + 0.5) / BARS) * (max - min) >= low && min + ((i + 0.5) / BARS) * (max - min) <= high) || undefined"
            :style="{ '--h': n ? 0.05 + (0.95 * n) / peak : 0 }"
          ></i>
        </div>
        <div class="uv-shop-track" :style="{ '--l': `${share(low)}%`, '--r': `${100 - share(high)}%` }">
          <input
            type="range"
            :min="min"
            :max="max"
            :step="step"
            v-hold="low"
            :value="low"
            :aria-label="text.lowest"
            :aria-valuetext="unit + low"
            @input="(e) => move(0, Number((e.target as HTMLInputElement).value))"
          /><input
            type="range"
            :min="min"
            :max="max"
            :step="step"
            v-hold="high"
            :value="high"
            :aria-label="text.highest"
            :aria-valuetext="unit + high"
            @input="(e) => move(1, Number((e.target as HTMLInputElement).value))"
          />
        </div>
      </div>
      <div class="uv-shop-money">
        <Amount :label="text.from" :unit="unit" :value="low" @commit="(n) => (n > high ? set(high, Math.min(max, n)) : move(0, n))" /><Amount
          :label="text.to"
          :unit="unit"
          :value="high"
          @commit="(n) => (n < low ? set(Math.max(min, n), low) : move(1, n))"
        />
      </div>
    </div>
  </details>
</template>
