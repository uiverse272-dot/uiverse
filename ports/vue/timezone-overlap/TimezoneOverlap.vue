<script setup lang="ts">
/**
 * Team timezone scrubber. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <TimezoneOverlap date="2027-03-16" :places="[{ name: 'Lisbon', zone: 'Europe/Lisbon' }, { name: 'Dubai', zone: 'Asia/Dubai', from: 8, to: 16 }]" />
 *
 * `zone` is an IANA name and every half hour goes through Intl on that `date`, so daylight saving is right,
 * even on the day the clocks change. `date` is a prop so the server and the browser draw the same thing;
 * "Now" moves to the real date and time. The bright part of the slider is when everybody is working.
 */
import { computed, shallowRef, useId } from "vue";
import { hourIn, instant, type Place, SLOTS, utc, words, works } from "./timezone-overlap";
import { useEffect } from "./effect";
import "./timezone-overlap.css";

const {
  places,
  date,
  defaultTime = "12:00",
  onChange,
  locale = "en-GB",
  labels,
} = defineProps<{
  places: Place[];
  /** the UTC day to scrub through, "YYYY-MM-DD" */
  date: string;
  /** where the slider starts, "HH:MM" in UTC */
  defaultTime?: string;
  onChange?: (at: Date) => void;
  locale?: string;
  labels?: Partial<typeof words>;
}>();

const t = computed(() => ({ ...words, ...labels }));
const id = useId();
const made = computed(() => defaultTime.split(":").map(Number));
const h = computed(() => made.value[0]);
const m = computed(() => made.value[1]);
const at = shallowRef({ date, day: date, slot: h.value * 2 + (m.value >= 30 ? 1 : 0) });
/* "Now" may have moved to another day; a new `date` from outside wins it back */
useEffect(() => {
  if (at.value.date !== date) at.value = { date, day: date, slot: at.value.slot };
}, [() => date]);

const move = (day: string, slot: number) => {
  at.value = { date, day, slot };
  onChange?.(instant(day, slot));
};
const now = () => {
  const d = new Date();
  move(d.toISOString().slice(0, 10), d.getUTCHours() * 2 + (d.getUTCMinutes() >= 30 ? 1 : 0));
};

const time = computed(() => instant(at.value.day, at.value.slot));
const show = (zone: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: zone, ...o }).format(time.value);
const today = computed(() => show("UTC", { weekday: "short" }));
const hours = computed(() => places.map((p) => hourIn(p.zone)));
const rows = computed(() =>
  places.map((p, i) => {
    const hour = hours.value[i](time.value),
      day = show(p.zone, { weekday: "short" });
    return { ...p, hour, on: works(hour, p), clock: show(p.zone, { hour: "2-digit", minute: "2-digit" }), day: day === today.value ? "" : day };
  }),
);
const count = computed(() => t.value.count(rows.value.filter((r) => r.on).length, rows.value.length));

/* runs of half hours when everybody is working: [first, one past the last] */
const shared = computed(() => {
  const shared: [number, number][] = [];
  for (let s = 0; s < SLOTS; s++) {
    if (!places.length || !places.every((p, i) => works(hours.value[i](instant(at.value.day, s)), p))) continue;
    const last = shared.at(-1);
    if (last?.[1] === s) last[1]++;
    else shared.push([s, s + 1]);
  }
  return shared;
});
/* the middle of the thumb goes from slot 0 to slot 47 */
const pos = (s: number) => (Math.min(SLOTS - 1, Math.max(0, s - 0.5)) / (SLOTS - 1)) * 100;
</script>

<template>
  <section class="uv-tzo" :aria-labelledby="`${id}-title`">
    <div class="uv-tzo-in">
      <div class="uv-tzo-row">
        <h2 :id="`${id}-title`">{{ t.title }}</h2>
        <button type="button" @click="now">{{ t.now }} <span aria-hidden="true">↺</span></button>
      </div>
      <ul>
        <li v-for="r in rows" :key="r.name">
          <div class="uv-tzo-row">
            <span
              >{{ r.name }}
              <small
                >· {{ r.on ? t.working : t.away }}<template v-if="r.day">{{ ` · ${r.day}` }}</template></small
              ></span
            ><strong
              ><bdi>{{ r.clock }}</bdi></strong
            >
          </div>
          <div class="uv-tzo-day" aria-hidden="true">
            <i v-for="(_, i) in 24" :key="i" :data-on="works(i, r) || undefined" :data-at="i === r.hour || undefined"></i>
          </div>
        </li>
      </ul>
      <div class="uv-tzo-slide">
        <span><i v-for="[a, b] in shared" :key="a" :style="{ insetInlineStart: `${pos(a)}%`, width: `${pos(b) - pos(a)}%` }"></i></span
        ><input
          type="range"
          :min="0"
          :max="SLOTS - 1"
          :value="at.slot"
          @input="(e) => move(at.day, Number((e.target as HTMLInputElement).value))"
          :aria-label="t.slider"
          :aria-describedby="`${id}-shared`"
          :aria-valuetext="[`${utc(at.slot)} UTC`, count, ...rows.map((r) => `${r.name} ${r.clock} ${r.on ? t.working : t.away}`)].join(', ')"
        />
      </div>
      <div class="uv-tzo-row uv-tzo-foot">
        <time :datetime="time.toISOString()"
          ><bdi>{{ utc(at.slot) }} UTC</bdi>, <bdi>{{ today }} {{ show("UTC", { day: "numeric", month: "short" }) }}</bdi></time
        ><b
          ><bdi>{{ count }}</bdi></b
        >
      </div>
      <p :id="`${id}-shared`">{{ t.shared(shared.map(([a, b]) => `${utc(a)}–${utc(b)}`)) }}</p>
    </div>
  </section>
</template>
