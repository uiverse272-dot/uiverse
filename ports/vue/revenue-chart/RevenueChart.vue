<script setup lang="ts">
/**
 * Revenue chart. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <RevenueChart title="Sales" :points="[{ label: '5 Oct' }, { label: '6 Oct' }]" current="This week" previous="Last week"
 *     :metrics="[{ id: 'revenue', name: 'Revenue', values: [1420, 1505], before: [1310, 1580], format: (v) => `$${v}` }]" />
 *
 * Tabs switch the metric, the buttons turn bars into a line, and the dashed line is the period before. The scale
 * fits any numbers, below zero too. Pointer or arrow keys read each point, and a hidden table holds them all.
 */
import { computed, ref, shallowRef, useId, type CSSProperties } from "vue";
import { change, curve, type Metric, plain, type Point, scaleFor, words } from "./revenue-chart";
import { RichText } from "./rich";
import type { Note } from "./types";
import Chip from "./Chip.vue";
import Tab from "./Tab.vue";
import "./revenue-chart.css";

const {
  title,
  subtitle,
  points,
  metrics,
  current,
  previous,
  periods,
  period,
  onPeriodChange,
  note,
  height = 360,
  defaultType = "bars",
  labels,
} = defineProps<{
  title: string;
  subtitle?: string;
  points: Point[];
  /** at least one */
  metrics: Metric[];
  /** the dates of this period: "5 Oct to 3 Nov" */
  current: string;
  previous?: string;
  /** adds a menu; give the chart new points and metrics when it changes */
  periods?: { id: string; name: string }[];
  period?: string;
  onPeriodChange?: (id: string) => void;
  /** a pin that explains one point */
  note?: Note;
  /** of the plot, in pixels */
  height?: number;
  defaultType?: "bars" | "line";
  labels?: Partial<typeof words>;
}>();

const t = computed(() => ({ ...words, ...labels }));
const id = useId();
const picked = ref(metrics[0].id);
const type = ref(defaultType);
const compare = ref(true);
const read = shallowRef<{ i: number; keys: boolean } | null>(null);
const open = ref(false);

const metric = computed(() => metrics.find((m) => m.id === picked.value) ?? metrics[0]);
const made = computed(() => metric.value);
const values = computed(() => made.value.values);
const before = computed(() => made.value.before);
const format = computed(() => metric.value.format ?? plain);
const short = computed(() => metric.value.short ?? format.value);
const n = computed(() => points.length);
const line = computed(() => type.value === "line");
const withPrev = computed(() => compare.value && !!before.value);
const scale = computed(() => scaleFor([...values.value.slice(0, n.value), ...(withPrev.value ? before.value!.slice(0, n.value) : [])]));
const y = (v: number) => ((v - scale.value.from) / (scale.value.to - scale.value.from)) * 100;
const x = (i: number) => ((i + 0.5) / n.value) * 100;
const zero = computed(() => y(0));
const at = computed(() => (read.value && read.value.i < n.value ? read.value.i : null));
const pin = computed(() => (note && note.at < n.value ? note : undefined));
const trace = (list: number[]) => curve(points.map((_, i) => [x(i), 100 - y(list[i])]));
const place = (i: number, v = values.value[i]) => ({ "--x": `${x(i)}%`, "--v": `${y(v)}%` }) as CSSProperties;
const say = (diff: number | null) => (diff === null ? "" : t.value.change(`${Math.abs(diff).toFixed(1)}%`, diff >= 0));
const name = (p: Point) => p.name ?? p.label;
const tell = (i: number) =>
  [
    `${name(points[i])}: ${format.value(values.value[i])}`,
    before.value && `${points[i].before ?? previous ?? t.value.versus}: ${format.value(before.value[i])}`,
    say(change(values.value[i], before.value?.[i])),
    pin.value?.at === i && pin.value.title,
  ]
    .filter(Boolean)
    .join(", ");

/* labels that fit a wide card, and the few of those that also fit a phone */
const wide = computed(() => Math.ceil(n.value / 11));
const few = computed(() => wide.value * Math.ceil(n.value / wide.value / 4));

function onTabKey(e: KeyboardEvent) {
  const tabs = [...(e.currentTarget as HTMLDivElement).querySelectorAll<HTMLElement>('[role="tab"]')],
    i = metrics.indexOf(metric.value);
  const flip = getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl" ? -1 : 1;
  const to = { ArrowRight: i + flip, ArrowLeft: i - flip, Home: 0, End: tabs.length - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const next = (to + tabs.length) % tabs.length;
  picked.value = metrics[next].id;
  tabs[next].focus();
}
function onReadKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    read.value = null;
    return;
  }
  const i = {
    ArrowRight: at.value === null ? 0 : at.value + 1,
    ArrowLeft: at.value === null ? n.value - 1 : at.value - 1,
    Home: 0,
    End: n.value - 1,
  }[e.key];
  if (i === undefined || !n.value) return;
  e.preventDefault();
  read.value = { i: Math.max(0, Math.min(n.value - 1, i)), keys: true };
}
const point = (e: PointerEvent) => {
  const box = (e.currentTarget as Element).getBoundingClientRect(),
    i = Math.max(0, Math.min(n.value - 1, Math.floor(((e.clientX - box.left) / box.width) * n.value)));
  if (n.value && (i !== at.value || read.value?.keys)) read.value = { i, keys: false };
};

const onPointerleave = (e: PointerEvent) => {
  if (e.pointerType === "mouse" && !(e.currentTarget as HTMLDivElement).contains(document.activeElement)) open.value = false;
};
</script>

<template>
  <section class="uv-rchart" :aria-labelledby="`${id}-title`">
    <div class="uv-rchart-in">
      <div class="uv-rchart-top">
        <div>
          <h2 :id="`${id}-title`">{{ title }}</h2>
          <p v-if="subtitle">{{ subtitle }}</p>
        </div>
        <select
          v-if="periods"
          :aria-label="t.period"
          :value="period"
          @change="
            (e) => {
              read = null;
              onPeriodChange?.((e.target as HTMLSelectElement).value);
            }
          "
        >
          <option v-for="p in periods" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
      <div class="uv-rchart-tabs" role="tablist" :aria-label="t.metric" @keydown="onTabKey">
        <Tab
          v-for="m in metrics"
          :key="m.id"
          :metric="m"
          :id="`${id}-${m.id}`"
          :on="m === metric"
          :panel="`${id}-panel`"
          :say="say"
          :pick="() => (picked = m.id)"
        />
      </div>
      <div role="tabpanel" :id="`${id}-panel`" :aria-labelledby="`${id}-${metric.id}`">
        <div class="uv-rchart-bar">
          <div>
            <span
              ><i class="uv-rchart-key"></i><bdi>{{ current }}</bdi></span
            ><span v-if="withPrev && previous"
              ><i class="uv-rchart-key" data-dash=""></i><bdi>{{ previous }}</bdi></span
            >
          </div>
          <div>
            <button v-if="before" type="button" class="uv-rchart-switch" role="switch" :aria-checked="compare" @click="compare = !compare">
              <i></i>{{ t.compare }}</button
            ><span class="uv-rchart-type" role="group" :aria-label="t.type"
              ><button type="button" :aria-label="t.bars" :aria-pressed="!line" @click="type = 'bars'">
                <svg viewBox="0 0 24 24"><path d="M5 20V11M10 20V5M15 20v-7M20 20V8" /></svg></button
              ><button type="button" :aria-label="t.line" :aria-pressed="line" @click="type = 'line'">
                <svg viewBox="0 0 24 24"><path d="m4 16 5-6 4 4 7-8M4 20h16" /></svg></button
            ></span>
          </div>
        </div>
        <div class="uv-rchart-plot" dir="ltr">
          <div class="uv-rchart-y" aria-hidden="true">
            <span v-for="v in scale.ticks" :key="v">{{ short(v) }}</span><i v-for="v in scale.ticks" :key="v" :style="{ '--y': `${y(v)}%` }">{{
              short(v)
            }}</i>
          </div>
          <div class="uv-rchart-area" :data-line="line || undefined" :style="{ height: `${height}px`, '--n': Math.max(1, n), '--z': `${zero}%` }">
            <div v-for="v in scale.ticks" :key="v" class="uv-rchart-grid" :data-zero="v === 0 || undefined" :style="{ '--y': `${y(v)}%` }"></div>
            <div v-if="at !== null" class="uv-rchart-band" :style="place(at)"></div>
            <div :key="current" class="uv-rchart-bars">
              <i
                v-for="(_, i) in points"
                :key="i"
                :data-at="i === at || undefined"
                :data-under="values[i] < 0 || undefined"
                :style="
                  { ...place(i), '--i': i, '--y': `${Math.min(y(values[i]), zero)}%`, '--h': `${Math.abs(y(values[i]) - zero)}%` } as CSSProperties
                "
              ></i>
            </div>
            <svg v-if="n > 1" class="uv-rchart-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path :d="`${trace(values)}L${x(n - 1)} ${100 - zero}L${x(0)} ${100 - zero}Z`" fill="currentColor" stroke="none" opacity=".1" />
              <path :d="trace(values)" /></svg
            ><svg
              v-if="n > 1 && before"
              class="uv-rchart-prev"
              :data-off="!compare || undefined"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path :d="trace(before)" /></svg
            ><i
              v-if="withPrev && n && (at !== null || n === 1)"
              class="uv-rchart-dot"
              :style="{ ...place(at ?? 0, before![at ?? 0]), '--c': 'var(--_prev)' } as CSSProperties"
            ></i
            ><i v-if="line && n" class="uv-rchart-dot" :style="place(at ?? n - 1)"></i>
            <div v-if="!n" class="uv-rchart-none">{{ t.empty }}</div>
            <div
              class="uv-rchart-read"
              :tabindex="n ? 0 : undefined"
              role="group"
              :aria-label="`${title}, ${metric.name}, ${current}. ${line ? t.line : t.bars}`"
              :aria-describedby="`${id}-help`"
              @pointermove="point"
              @pointerdown="point"
              @pointerleave="(e) => e.pointerType === 'mouse' && (read = null)"
              @focusout="read = null"
              @keydown="onReadKey"
            ></div>
            <div
              v-if="pin"
              class="uv-rchart-note"
              :style="place(pin.at)"
              @pointerenter="(e) => e.pointerType === 'mouse' && (open = true)"
              @pointerleave="onPointerleave"
            >
              <button
                type="button"
                class="uv-rchart-pin"
                :aria-label="pin.title"
                :aria-expanded="open"
                :aria-controls="open ? `${id}-note` : undefined"
                :aria-describedby="open ? `${id}-note` : undefined"
                @focusin="
                  () => {
                    read = null;
                    open = true;
                  }
                "
                @focusout="open = false"
                @click="open = true"
                @keydown="(e) => e.key === 'Escape' && (open = false)"
              >
                <svg viewBox="0 0 24 24"><path d="M4 12.6V4h8.6l7.4 7.4-8.6 8.6zM8.5 8.4v.1" /></svg>
              </button>
              <div v-if="open" class="uv-rchart-card" :id="`${id}-note`" :data-side="x(pin.at) > 50 ? 'before' : 'after'">
                <strong>{{ pin.title }}</strong>
                <p><RichText :of="pin.body" /></p>
              </div>
            </div>
            <div v-if="at !== null" class="uv-rchart-tip" aria-hidden="true" :data-side="x(at) > 55 ? 'before' : 'after'" :style="place(at)">
              <strong>{{ name(points[at]) }}</strong>
              <div>
                <i class="uv-rchart-key"></i>{{ metric.name }}<b>{{ format(values[at]) }}</b>
              </div>
              <div v-if="before">
                <i class="uv-rchart-key" data-dash=""></i>{{ points[at].before ?? previous ?? t.versus }}<b>{{ format(before[at]) }}</b>
              </div>
              <div v-if="change(values[at], before?.[at]) !== null">
                {{ t.versus }}<Chip :value="change(values[at], before?.[at])" :lower-is-better="metric.lowerIsBetter" />
              </div>
            </div>
          </div>
          <div class="uv-rchart-x" aria-hidden="true">
            <template v-for="(p, i) in points" :key="i"
              ><span
                v-if="!((n - 1 - i) % wide)"
                :data-wide="(n - 1 - i) % few ? '' : undefined"
                :data-end="(n > 8 && i === n - 1) || undefined"
                :data-at="i === at || undefined"
                :style="place(i, 0)"
                >{{ p.label }}</span
              ></template
            >
          </div>
        </div>
        <div class="uv-rchart-sr" :id="`${id}-help`">{{ t.help }}</div>
        <div class="uv-rchart-sr" aria-live="polite">
          <template v-if="read?.keys && at !== null">{{ tell(at) }}</template>
        </div>
        <div class="uv-rchart-sr">
          <table>
            <caption>
              {{
                `${title}, ${metric.name}`
              }}
            </caption>
            <thead>
              <tr>
                <td></td>
                <th scope="col">{{ current }}</th>
                <th v-if="before" scope="col">{{ previous ?? t.versus }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(p, i) in points" :key="i">
                <th scope="row">{{ name(p) }}</th>
                <td>{{ format(values[i]) }}</td>
                <td v-if="before">{{ format(before[i]) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
