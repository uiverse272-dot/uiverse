<script setup lang="ts">
import { computed, ref } from "vue";
import { add, change, plain, type TabProps } from "./revenue-chart";
import { useEffect } from "./effect";
import Chip from "./Chip.vue";
import "./revenue-chart.css";

const { metric: m, id, on, panel, say, pick } = defineProps<TabProps>();

const total = computed(() => m.total ?? add(m.values));
const diff = computed(() => change(total.value, m.totalBefore ?? (m.before && add(m.before))));
/* runs from the number on screen to the new one; the first one is there at once, on the server too */
const shown = ref(total.value);
let last = total.value;
useEffect(() => {
  const from = last,
    still = matchMedia("(prefers-reduced-motion: reduce)").matches,
    t0 = performance.now();
  if (from === total.value) return;
  let frame = requestAnimationFrame(function step(now) {
    const k = still ? 1 : Math.min(1, Math.max(0, now - t0) / 600),
      v = from + (total.value - from) * (1 - (1 - k) ** 3);
    last = k === 1 ? total.value : Number.isInteger(total.value) ? Math.round(v) : v;
    shown.value = last;
    if (k < 1) frame = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(frame);
}, [total]);
const format = computed(() => m.format ?? plain);
</script>

<template>
  <button
    type="button"
    role="tab"
    :id="id"
    :aria-selected="on"
    :aria-controls="panel"
    :tabindex="on ? 0 : -1"
    :aria-label="[`${m.name} ${format(total)}`, say(diff)].filter(Boolean).join(', ')"
    @click="pick"
  >
    <b>{{ format(shown) }}</b
    ><span>{{ m.name }} <Chip :value="diff" :lower-is-better="m.lowerIsBetter" /></span>
  </button>
</template>
