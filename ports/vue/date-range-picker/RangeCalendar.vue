<script setup lang="ts">
import { computed, h, ref, useTemplateRef } from "vue";
import { type CalendarProps, type DateRange, firstOf, formatter, monthOf, shortDate, toDay, toIso, words } from "./date-range-picker";
import { RichText } from "./rich";
import { afterRender } from "./effect";
import "./date-range-picker.css";

const {
  value,
  onChange,
  onDone,
  focusOn,
  today,
  min: minDay,
  max: maxDay,
  unavailable = [],
  minNights = 1,
  price,
  currency = "USD",
  locale = "en",
  weekStart = 1,
  flexible,
  text,
} = defineProps<
  CalendarProps & {
    value: DateRange;
    onChange: (value: DateRange) => void;
    /** shows a Done button */
    onDone?: () => void;
    /** takes the focus to one end when it appears */
    focusOn?: "start" | "end";
  }
>();

const t = computed(() => ({ ...words, ...text }));
const min = computed(() => minDay ?? today);
const max = computed(() => maxDay ?? toIso(toDay(min.value) + 365));
const first = computed(() => toDay(min.value));
const last = computed(() => toDay(max.value));
const start = computed(() => (value.start ? toDay(value.start) : null));
const end = computed(() => (value.end ? toDay(value.end) : null));
const flex = computed(() => value.flex ?? 0);
const at = ref(
  Math.min(last.value, (focusOn === "end" ? (end.value ?? (start.value === null ? null : start.value + minNights)) : start.value) ?? first.value),
);
const view = ref(monthOf(at.value));
const point = ref<number | null>(null);
const warning = ref("");
const months = useTemplateRef<HTMLDivElement>("months");
let refocus = Boolean(focusOn);
/* a day reached by keyboard may be in another month, so its button exists only after the render */
afterRender(() => {
  if (refocus) months.value?.querySelector<HTMLElement>('td [tabindex="0"]')?.focus();
  refocus = false;
}, [
  at,
  view,
  point,
  warning,
  () => value,
  () => focusOn,
  () => today,
  () => minDay,
  () => maxDay,
  () => unavailable,
  () => minNights,
  () => currency,
  () => locale,
  () => weekStart,
  () => flexible,
  () => text,
]);

const booked = (day: number) => (typeof unavailable === "function" ? unavailable(toIso(day)) : unavailable.includes(toIso(day)));
const taken = (day: number) => day < first.value || day >= last.value || booked(day);
const canStart = (day: number) => {
  for (let i = 0; i < minNights; i++) if (taken(day + i)) return false;
  return true;
};
const picking = computed(() => start.value !== null && end.value === null);
const latest = computed(() => {
  let latest = start.value ?? 0;
  if (picking.value) while (!taken(latest)) latest++;
  return latest;
});
const canEnd = (day: number) => picking.value && day >= start.value! + minNights && day <= latest.value;
const preview = computed(() => (point.value !== null && canEnd(point.value) ? point.value : null));
const until = computed(() => end.value ?? preview.value);

const name = computed(() => formatter(locale, { weekday: "long", day: "numeric", month: "long" }));
const short = computed(() => formatter(locale, shortDate));
const number = computed(() => formatter(locale, { day: "numeric" }));
const title = computed(() => formatter(locale, { month: "long", year: "numeric" }));
const weekday = computed(() => formatter(locale, { weekday: "long" }));
const weekdayShort = computed(() => formatter(locale, { weekday: "short" }));
const coins = computed(
  () => new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }),
);
const total = computed(() =>
  start.value === null || until.value === null || !price
    ? 0
    : Array.from({ length: until.value - start.value }, (_, i) => price(toIso(start.value! + i))).reduce((a, b) => a + b, 0),
);
const why = (day: number) => {
  if (picking.value && day > start.value! && day < start.value! + minNights) return t.value.minimum(minNights);
  if (canEnd(day)) return taken(day) ? t.value.leaveOnly : "";
  return canStart(day) ? "" : day < first.value || day > last.value ? t.value.outside : booked(day) ? t.value.booked : t.value.tooShort;
};

function pick(day: number) {
  at.value = day;
  point.value = null;
  warning.value = "";
  if (canEnd(day)) return onChange({ ...value, end: toIso(day) });
  if (picking.value && day === start.value) return onChange({ ...value, start: null });
  const no = why(day);
  if (no) warning.value = `${short.value(day)}: ${no}`;
  else onChange({ ...value, start: toIso(day), end: null });
}
/* a narrow panel hides the second month */
const wide = () => Boolean(months.value?.querySelector<HTMLElement>("table + table")?.offsetParent);
function turn(by: number) {
  const to = view.value + by;
  view.value = to;
  if (monthOf(at.value) !== to && !(wide() && monthOf(at.value) === to + 1)) at.value = Math.max(first.value, firstOf(to));
}
function onKeyDown(e: KeyboardEvent) {
  const flip = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1,
    column = (at.value + 4 - weekStart + 7) % 7;
  const addMonths = (n: number) => {
    const m = monthOf(at.value) + n;
    return Math.min(firstOf(m) + at.value - firstOf(monthOf(at.value)), firstOf(m + 1) - 1);
  };
  const to = {
    ArrowLeft: at.value - flip,
    ArrowRight: at.value + flip,
    ArrowUp: at.value - 7,
    ArrowDown: at.value + 7,
    Home: at.value - column,
    End: at.value + 6 - column,
    PageUp: addMonths(-1),
    PageDown: addMonths(1),
  }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  const day = Math.max(first.value, Math.min(last.value, to)),
    month = monthOf(day),
    side = wide() ? 1 : 0;
  refocus = true;
  at.value = day;
  point.value = day;
  warning.value = "";
  if (month < view.value) view.value = month;
  else if (month > view.value + side) view.value = month - side;
}

const cell = (day: number) => {
  const from = day === start.value,
    to = day === until.value,
    inside = start.value !== null && until.value !== null && day >= start.value && day <= until.value && until.value > start.value;
  const near =
    flex.value > 0 && !inside && !from && day >= first.value && [start.value, end.value].some((d) => d !== null && Math.abs(day - d) <= flex.value);
  const leaves = canEnd(day),
    off = !leaves && !canStart(day),
    cost = price && !off ? coins.value.format(price(toIso(day))) : "";
  const notes = [name.value(day), cost, from || day === end.value ? "" : why(day), from ? t.value.start : "", day === end.value ? t.value.end : ""]
    .filter(Boolean)
    .join(", ");
  return h(
    "td",
    {
      key: day,
      "aria-selected": from || (end.value !== null && inside),
      "data-in": (inside && !preview.value) || undefined,
      "data-preview": (inside && preview.value) || undefined,
      "data-from": from || undefined,
      "data-to": to || undefined,
    },
    [
      h(
        "button",
        {
          type: "button",
          class: "uv-stay-day",
          tabindex: day === at.value ? 0 : -1,
          "aria-label": notes,
          "aria-disabled": off,
          "aria-current": day === toDay(today) ? "date" : undefined,
          "data-end": from || day === end.value ? "end" : to ? "preview" : undefined,
          "data-booked": (booked(day) && !leaves) || undefined,
          "data-flex": near || undefined,
          onClick: () => pick(day),
          onKeydown: onKeyDown,
          onPointerenter: () => (point.value = day),
        },
        [number.value(day), price ? h("small", [cost || " "]) : null],
      ),
    ],
  );
};
const month = (m: number) => {
  const from = firstOf(m),
    lead = (from + 4 - weekStart + 7) % 7,
    count = firstOf(m + 1) - from;
  return h("table", { key: m, role: "grid" }, [
    h("caption", { "aria-live": "polite" }, [title.value(from)]),
    h("thead", [
      h("tr", [
        Array.from({ length: 7 }, (_, i) => 3 + weekStart + i).map((d) =>
          h("th", { key: d, scope: "col", "aria-label": weekday.value(d) }, [weekdayShort.value(d)]),
        ),
      ]),
    ]),
    h("tbody", [
      [0, 1, 2, 3, 4, 5].map((w) =>
        h("tr", { key: w }, [
          Array.from({ length: 7 }, (_, i) => w * 7 + i - lead).map((d) => (d < 0 || d >= count ? h("td", { key: d }) : cell(from + d))),
        ]),
      ),
    ]),
  ]);
};

const nights = computed(() => (start.value !== null && until.value !== null ? until.value - start.value : 0));
const hint = computed(() =>
  [
    start.value === null
      ? ""
      : until.value === null
        ? `${t.value.start}: ${short.value(start.value)}`
        : `${short.value(start.value)} – ${short.value(until.value)}`,
    nights.value && price ? t.value.average(coins.value.format(Math.round(total.value / nights.value))) : "",
    flex.value ? t.value.flex(flex.value) : "",
    nights.value || minNights < 2 ? "" : t.value.minimum(minNights),
  ]
    .filter(Boolean)
    .join(" · "),
);

const onClick = () => {
  warning.value = "";
  refocus = true;
  onChange({ ...value, start: null, end: null });
};
</script>

<template>
  <div class="uv-stay">
    <div class="uv-stay-cal">
      <div v-if="flexible || minNights > 1" class="uv-stay-top">
        <div v-if="flexible" role="group" :aria-label="t.flexible">
          <button v-for="n in [0, ...flexible]" :key="n" type="button" :aria-pressed="n === flex" @click="onChange({ ...value, flex: n })">
            {{ n ? t.flex(n) : t.exact }}
          </button>
        </div>
        <small
          ><s aria-hidden="true">{{ number(13) }}</s> {{ t.booked
          }}<template v-if="minNights > 1">{{ ` · ${t.minimum(minNights)}` }}</template></small
        >
      </div>
      <div class="uv-stay-months" ref="months" @pointerleave="point = null">
        <button type="button" class="uv-stay-turn" :aria-label="t.previous" :disabled="view <= monthOf(first)" @click="turn(-1)">
          <svg viewBox="0 0 24 24"><path d="m14.500 6-6 6 6 6" /></svg></button
        ><button type="button" class="uv-stay-turn" :aria-label="t.next" :disabled="view >= monthOf(last)" @click="turn(1)">
          <svg viewBox="0 0 24 24"><path d="m9.500 6 6 6-6 6" /></svg></button
        ><RichText :of="() => month(view)" /><RichText :of="() => month(view + 1)" />
      </div>
      <div class="uv-stay-foot">
        <p aria-live="polite" :data-preview="preview !== null || undefined" :data-warn="warning ? '' : undefined">
          <b>{{ start === null ? t.pickStart : !nights ? t.pickEnd : `${t.nights(nights)}${price ? ` · ${coins.format(total)}` : ""}` }}</b
          ><small>{{ warning || (picking && point !== null && why(point)) || hint }}</small>
        </p>
        <button type="button" :disabled="start === null" @click="onClick">{{ t.clear }}</button
        ><button v-if="onDone" type="button" @click="onDone">{{ t.done }}</button>
      </div>
    </div>
  </div>
</template>
