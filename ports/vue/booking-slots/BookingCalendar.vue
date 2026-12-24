<script setup lang="ts">
/**
 * Appointment picker. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <BookingCalendar :today="new Date()" :get-free="(day) => free[isoDay(day)] ?? []" @book="(start, minutes) => save(start, minutes)" />
 *
 * `getFree` returns the day in quarter hours from `opens`, true where nothing is booked. The bar
 * under each day shows how much is left. Arrow keys move by day and week, Page Up and Down by four
 * weeks, and closed days are skipped. `locale` sets the language of every date.
 */
import { computed, ref, shallowRef, useTemplateRef } from "vue";
import { addDays, monthOf, sameDay, type Zone } from "./booking-slots";
import { useEffect } from "./effect";
import "./booking-slots.css";

const {
  today,
  getFree,
  onBook,
  opens = 9 * 60,
  lengths = [15, 30, 60],
  zones,
  locale = "en",
  weekStart = 0,
  start = today,
} = defineProps<{
  today: Date;
  getFree: (day: Date) => boolean[];
  /** `start` is in the time of the place you visit */
  onBook: (start: Date, minutes: number) => void;
  /** opening time, in minutes after midnight */
  opens?: number;
  lengths?: number[];
  /** offers other time zones; the first is the place itself */
  zones?: Zone[];
  locale?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  /** the day that starts selected */
  start?: Date;
}>();

const month = shallowRef(monthOf(start));
const day = shallowRef(start);
const length = ref(lengths[Math.min(1, lengths.length - 1)]);
const time = ref<number | null>(null);
const zone = ref(0);
const grid = useTemplateRef<HTMLTableSectionElement>("grid");
let refocus = false;

const text = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o).format(d);
const free = (d: Date) => (d < today && !sameDay(d, today) ? [] : getFree(d));
/* every start where the whole visit fits */
const starts = (d: Date) => {
  const f = free(d),
    n = length.value / 15,
    out: number[] = [];
  for (let q = 0; q + n <= f.length; q += n) if (f.slice(q, q + n).every(Boolean)) out.push(opens + q * 15);
  return out;
};
const clock = (m: number) => text(new Date(2000, 0, 1, 0, m + (zones?.[zone.value].offset ?? 0) * 60), { hour: "numeric", minute: "2-digit" });

/* a day chosen by keyboard may be in another month, so its button exists only after the render */
useEffect(() => {
  if (refocus) grid.value?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
  refocus = false;
}, [day]);

function choose(d: Date) {
  day.value = d;
  time.value = null;
  month.value = monthOf(d);
}
function onKeyDown(e: KeyboardEvent, from: Date) {
  const flip = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1;
  const step = { ArrowLeft: -flip, ArrowRight: flip, ArrowUp: -7, ArrowDown: 7, PageUp: -28, PageDown: 28 }[e.key];
  if (!step) return;
  e.preventDefault();
  let d = addDays(from, step);
  for (let i = 0; i < 40 && !starts(d).length; i++) d = addDays(d, Math.sign(step));
  if (!starts(d).length) return;
  refocus = true;
  choose(d);
}

const lead = computed(() => (month.value.getDay() - weekStart + 7) % 7);
const count = computed(() => new Date(month.value.getFullYear(), month.value.getMonth() + 1, 0).getDate());
const cells = computed<(Date | null)[]>(() => [
  ...Array<null>(lead.value).fill(null),
  ...Array.from({ length: count.value }, (_, i) => addDays(month.value, i)),
]);
const weeks = computed(() => Array.from({ length: Math.ceil(cells.value.length / 7) }, (_, i) => cells.value.slice(i * 7, i * 7 + 7)));
const shown = computed(() => cells.value.some((d) => d && sameDay(d, day.value) && starts(d).length));
const entry = computed(() => (shown.value ? day.value : cells.value.find((d) => d && starts(d).length)));
const open = computed(() => starts(day.value));
const parts = computed(() =>
  [
    { name: "Morning", times: open.value.filter((m) => m < 720) },
    { name: "Afternoon", times: open.value.filter((m) => m >= 720) },
  ].filter((p) => p.times.length),
);
const turn = (n: number) => (month.value = new Date(month.value.getFullYear(), month.value.getMonth() + n, 1));

const fOf = (d: Date) => free(d);
const shareOf = (d: Date) => (fOf(d).length ? fOf(d).filter(Boolean).length / fOf(d).length : 0);
</script>

<template>
  <div class="uv-book">
    <div class="uv-book-in">
      <section class="uv-book-cal">
        <div class="uv-book-top">
          <h2 aria-live="polite">{{ text(month, { month: "long", year: "numeric" }) }}</h2>
          <div>
            <button type="button" aria-label="Previous month" :disabled="month <= monthOf(today)" @click="turn(-1)">
              <svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg></button
            ><button type="button" aria-label="Next month" @click="turn(1)">
              <svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg>
            </button>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th
                v-for="d in Array.from({ length: 7 }, (_, i) => new Date(2000, 0, 2 + weekStart + i))"
                :key="d.getDay()"
                scope="col"
                :aria-label="text(d, { weekday: 'long' })"
              >
                {{ text(d, { weekday: "short" }) }}
              </th>
            </tr>
          </thead>
          <tbody ref="grid">
            <tr v-for="(week, w) in weeks" :key="w">
              <template v-for="(d, i) in week" :key="i"
                ><td v-if="!d"></td>
                <td v-else>
                  <button
                    type="button"
                    class="uv-book-day"
                    :disabled="!starts(d).length"
                    :data-few="shareOf(d) < 0.35 || undefined"
                    :aria-current="sameDay(d, today) ? 'date' : undefined"
                    :aria-pressed="sameDay(d, day)"
                    :tabindex="entry && sameDay(d, entry) ? 0 : -1"
                    :style="{ '--free': shareOf(d) }"
                    :aria-label="`${text(d, { weekday: 'long', day: 'numeric', month: 'long' })}, ${starts(d).length} times free`"
                    @click="choose(d)"
                    @keydown="(e) => onKeyDown(e, d)"
                  >
                    {{ text(d, { day: "numeric" }) }}
                  </button>
                </td></template
              >
            </tr>
          </tbody>
        </table>
      </section>
      <section class="uv-book-side">
        <h3>{{ text(day, { weekday: "long", day: "numeric", month: "long" }) }}</h3>
        <div class="uv-book-len" role="group" aria-label="Visit length">
          <button
            v-for="l in lengths"
            :key="l"
            type="button"
            :aria-pressed="l === length"
            @click="
              () => {
                length = l;
                time = null;
              }
            "
          >
            {{ l }} min
          </button>
        </div>
        <div class="uv-book-times">
          <p v-if="!parts.length">No gap that long. Try a shorter visit.</p>
          <template v-for="p in parts" :key="p.name"
            ><p>
              {{ p.name }}<template v-if="zone">{{ ` in ${zones![0].name}` }}</template>
            </p>
            <button v-for="m in p.times" :key="m" type="button" :aria-pressed="m === time" @click="time = m">{{ clock(m) }}</button></template
          >
        </div>
        <label v-if="zones"
          >Times shown in<select :value="zone" @change="(e) => (zone = Number((e.target as HTMLSelectElement).value))">
            <option v-for="(z, i) in zones" :key="z.name" :value="i">{{ z.name }}</option>
          </select></label
        ><button
          type="button"
          class="uv-book-go"
          :disabled="time === null"
          @click="onBook(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, time!), length)"
        >
          {{ time === null ? "Pick a time" : `Book ${clock(time)}` }}
        </button>
      </section>
    </div>
  </div>
</template>
