<script setup lang="ts">
/**
 * Habit heatmap. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <HabitHeatmap today="2026-12-06" :habits="[{ id: 'run', name: 'Run', unit: 'km', log: { '2026-12-05': { value: 8, note: 'Hills' } } }]"
 *     @log="async (habit, day, entry) => { await save(habit, day, entry); reload(); }" />
 *
 * A year of a habit, one square a day. `onLog` gets a new entry, or null for a cleared day; put it into `log`
 * yourself. If it throws, the message shows in the editor. Without `onLog` the year is read only.
 * Days are plain "YYYY-MM-DD", never local times. A value of 0 counts as not logged.
 */
import { computed, ref, shallowRef, useId, useTemplateRef, type CSSProperties } from "vue";
import { bring, DAY, type Entry, has, iso, ms, quarters, RAMP, shift, streaks, words, type Words } from "./habit-heatmap";
import { RichText } from "./rich";
import type { Habit } from "./types";
import { useEffect } from "./effect";
import Editor from "./Editor.vue";
import "./habit-heatmap.css";

const {
  habits,
  today,
  onLog,
  defaultHabit,
  weekStart = 1,
  locale = "en-GB",
  labels,
} = defineProps<{
  /** at least one */
  habits: Habit[];
  /** "YYYY-MM-DD" */
  today: string;
  onLog?: (habit: string, day: string, entry: Entry | null) => void | Promise<void>;
  defaultHabit?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  locale?: string;
  labels?: Partial<Words>;
}>();

const t = computed(() => ({ ...words, ...labels }));
const id = useId();
const picked = ref(defaultHabit ?? habits[0].id);
const year = ref(Number(today.slice(0, 4)));
const cursor = ref(shift(today, -1));
const tip = shallowRef<{ day: string; x: number; y: number; side: number } | null>(null);
/* what lights up while the rest dims: "current", "longest", "level 2" or "month 5" */
const held = ref("");
const over = ref("");
const editing = ref("");
const popped = ref("");
const said = shallowRef<{ day: string; amount: string | null } | null>(null);
const root = useTemplateRef<HTMLElement>("root");

const habit = computed(() => habits.find((h) => h.id === picked.value) ?? habits[0]);
const made = computed(() => habit.value);
const log = computed(() => made.value.log);
const cuts = computed(() => habit.value.cuts ?? quarters(log.value));
const colors = computed(() => habit.value.colors ?? RAMP!);
const level = (v: number) => 1 + cuts.value.filter((c) => v >= c).length;
const text = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o }).format(ms(day));
const number = (v: number, digits = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(v);
const amount = (v: number, digits?: number) => `${number(v, digits)} ${v === 1 ? (habit.value.unitOne ?? habit.value.unit) : habit.value.unit}`;
const brief = (day: string) => text(day, { day: "numeric", month: "short" });
/* two parts, because browsers and Node do not agree on the comma between them */
const weekday = computed(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long" }));
const date = computed(() => new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }));
const full = (day: string) => `${weekday.value.format(ms(day))} ${date.value.format(ms(day))}`;

/* the year */
const first = computed(() => `${year.value}-01-01`);
const last = computed(() => `${year.value}-12-31`);
const lead = computed(() => (new Date(ms(first.value)).getUTCDay() - weekStart + 7) % 7);
const count = computed(() => (ms(last.value) - ms(first.value)) / DAY + 1);
const days = computed(() => Array.from({ length: count.value }, (_, i) => shift(first.value, i)));
const week = (day: string) => Math.floor(((ms(day) - ms(first.value)) / DAY + lead.value) / 7);
const cols = computed(() => ({ "--cols": week(last.value) + 1 }) as CSSProperties);
const thisYear = computed(() => Number(today.slice(0, 4)));
const oldest = computed(() => Math.min(thisYear.value, ...habits.flatMap((h) => Object.keys(h.log).map((d) => Number(d.slice(0, 4))))));
const stop = computed(() => (cursor.value.startsWith(`${year.value}-`) ? cursor.value : last.value < today ? last.value : today));

/* the figures */
const done = computed(() => days.value.filter((d) => d <= today && has(log.value, d)));
const total = computed(() => done.value.reduce((s, d) => s + log.value[d].value, 0));
const passed = computed(() => Math.max(1, days.value.filter((d) => d <= today).length));
const made2 = computed(() => streaks(log.value, today, year.value));
const current = computed(() => made2.value.current);
const longest = computed(() => made2.value.longest);
const months = computed(() =>
  Array.from({ length: 12 }, (_, m) => {
    const from = iso(Date.UTC(year.value, m, 1)),
      to = iso(Date.UTC(year.value, m + 1, 0)),
      hit = done.value.filter((d) => d >= from && d <= to);
    return {
      from,
      to,
      n: hit.length,
      sum: hit.reduce((s, d) => s + log.value[d].value, 0),
      name: text(from, { month: "long" }),
      short: text(from, { month: "short" }),
    };
  }),
);
const top = computed(() => Math.max(...months.value.map((m) => m.sum)));
const peak = computed(() => months.value.findIndex((m) => m.sum === top.value));
const whole = (v: number) => (v >= 100 ? 0 : 2);

const lit = computed(() => over.value || held.value);
const made3 = computed(() => lit.value.split(" "));
const kind = computed(() => made3.value[0]);
const nth = computed(() => made3.value[1]);
const inside = (d: string) =>
  kind.value === "level"
    ? has(log.value, d) && level(log.value[d].value) === Number(nth.value)
    : kind.value === "month"
      ? Number(d.slice(5, 7)) - 1 === Number(nth.value)
      : kind.value === "current"
        ? d >= current.value.from && d <= current.value.to
        : d >= longest.value.from && d <= longest.value.to;
const month = computed(() => (kind.value === "month" ? Number(nth.value) : tip.value ? Number(tip.value.day.slice(5, 7)) - 1 : null));
const away = (d: string) => (has(log.value, d) ? undefined : habit.value.away?.find((a) => d >= a.from && d <= a.to));
const about = (d: string) => (d > today ? t.value.future : has(log.value, d) ? amount(log.value[d].value) : (away(d)?.note ?? t.value.notLogged));

const square = (d: string) => root.value?.querySelector<HTMLElement>(`[data-day="${d}"]`);
useEffect(() => bring(root.value, today), [() => today, year]);

function show(d: string) {
  const box = root.value!.getBoundingClientRect(),
    s = square(d)!.getBoundingClientRect(),
    x = s.left + s.width / 2 - box.left;
  tip.value = { day: d, x, y: box.bottom - s.top + 8, side: (x / box.width) * 100 };
}
const press = (key: string, day: string, from: Element) => {
  const wasHeld = held.value;
  held.value = wasHeld === key ? "" : key;
  over.value = "";
  if (wasHeld !== key && day) bring(from, day);
};
/* hovering previews what pressing keeps */
const light = (key: string, day = "") => ({
  "aria-pressed": held.value === key,
  onClick: (e: MouseEvent) => press(key, day, e.currentTarget as Element),
  onPointerenter: (e: PointerEvent) => e.pointerType === "mouse" && (over.value = key),
  onPointerleave: () => (over.value = ""),
});
const reset = () => {
  held.value = "";
  over.value = "";
  tip.value = null;
  popped.value = "";
};

function onDayKey(e: KeyboardEvent) {
  const from = (e.target as HTMLElement).dataset.day;
  if (!from) return;
  const flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
    m = months.value[Number(from.slice(5, 7)) - 1];
  const step = { ArrowLeft: -7 * flip, ArrowRight: 7 * flip, ArrowUp: -1, ArrowDown: 1 }[e.key];
  let to = step ? shift(from, step) : e.key === "Home" ? m.from : e.key === "End" ? m.to : "";
  if (!to) return;
  e.preventDefault();
  if (to > today) to = e.key === "End" ? today : from;
  if (to < first.value || to > last.value) return;
  cursor.value = to;
  square(to)?.focus();
}
async function save(day: string, entry: Entry | null) {
  await onLog?.(habit.value.id, day, entry);
  editing.value = "";
  popped.value = day;
  said.value = { day, amount: entry && amount(entry.value) };
}

const vars = computed(() => Object.fromEntries(colors.value.map((c, i) => [`--l${i + 1}`, c])) as CSSProperties);

const onClick = () => {
  year.value = thisYear.value;
  cursor.value = today;
  editing.value = today;
};
const eOf = (d: string) => (d <= today && has(log.value, d) ? log.value[d] : null);
const wOf = (d: string) => week(d);
const onClick2 = (e: MouseEvent) => {
  const d = (e.target as HTMLElement).dataset.day;
  if (!d || d > today) return;
  cursor.value = d;
  if (onLog) {
    tip.value = null;
    editing.value = d;
  } else show(d);
};
</script>

<template>
  <section
    class="uv-habit"
    ref="root"
    :aria-label="habit.name"
    :style="vars"
    @keydown="
      (e) => {
        if (e.key === 'Escape' && !editing) {
          tip = null;
          held = '';
        }
      }
    "
  >
    <div class="uv-habit-in">
      <div class="uv-habit-top">
        <fieldset v-if="habits.length > 1" class="uv-habit-pick">
          <legend class="uv-habit-sr">{{ t.habit }}</legend>
          <label v-for="h in habits" :key="h.id"
            ><input
              type="radio"
              :name="`${id}-habit`"
              :checked="h === habit"
              @change="
                () => {
                  picked = h.id;
                  reset();
                }
              "
            /><RichText :of="h.icon" />{{ h.name }}</label
          >
        </fieldset>
        <div class="uv-habit-act">
          <select
            v-if="oldest < thisYear"
            :aria-label="t.year"
            :value="year"
            @change="
              (e) => {
                year = Number((e.target as HTMLSelectElement).value);
                reset();
              }
            "
          >
            <option v-for="(_, i) in thisYear - oldest + 1" :key="i">{{ thisYear - i }}</option></select
          ><button v-if="onLog" type="button" class="uv-habit-go" @click="onClick">{{ has(log, today) ? t.editToday : t.logToday }}</button>
        </div>
      </div>
      <div class="uv-habit-figs">
        <button type="button" v-bind="light('current', current.n ? current.from : '')">
          <span>{{ t.current }}</span><b
            ><bdi
              >{{ current.n }} <small>{{ t.dayUnit(current.n) }}</small></bdi
            ></b
          ><span
            ><bdi>{{ current.n ? t.since(brief(current.from), current.open) : t.start }}</bdi></span
          ></button
        ><button type="button" v-bind="light('longest', longest.from)">
          <span>{{ t.longest(year) }}</span><b
            ><bdi
              >{{ longest.n }} <small>{{ t.dayUnit(longest.n) }}</small></bdi
            ></b
          ><span
            ><bdi>{{ longest.n ? t.range(brief(longest.from), brief(longest.to)) : t.nothing }}</bdi></span
          >
        </button>
        <div>
          <span>{{ t.total }}</span><b
            ><bdi
              >{{ number(total, whole(total)) }} <small>{{ habit.unit }}</small></bdi
            ></b
          ><span
            ><bdi>{{ done.length ? t.each(amount(total / done.length, 1)) : t.nothing }}</bdi></span
          >
        </div>
        <div>
          <span>{{ t.logged }}</span><b>{{ done.length }}</b
          ><span>{{ t.share(passed, Math.round((done.length / passed) * 100)) }}</span>
        </div>
      </div>
      <div>
        <div class="uv-habit-scroll" @scroll="tip && (tip = null)">
          <div class="uv-habit-plot">
            <div class="uv-habit-cols" :style="cols" aria-hidden="true">
              <span v-for="m in months" :key="m.from" :style="{ gridColumn: `${week(m.from) + 1} / span 3` }">{{ m.short }}</span>
            </div>
            <div class="uv-habit-week" aria-hidden="true">
              <span v-for="(_, i) in days.slice(0, 7)" :key="i"
                ><template v-if="!(i % 2 || i > 4)">{{ text(iso(Date.UTC(2023, 0, 1 + weekStart + i)), { weekday: "short" }) }}</template></span
              >
            </div>
            <div
              class="uv-habit-cols"
              :style="cols"
              role="group"
              :aria-label="t.days"
              :aria-describedby="`${id}-hint`"
              @keydown="onDayKey"
              @pointerleave="tip = null"
              @focusout="tip = null"
              @pointerover="
                (e) => {
                  const d = (e.target as HTMLElement).dataset.day;
                  if (d && e.pointerType === 'mouse') show(d);
                }
              "
              @focusin="
                (e) => {
                  if ((e.target as HTMLDivElement).matches(':focus-visible') && !editing) show((e.target as HTMLDivElement).dataset.day!);
                }
              "
              @click="onClick2"
            >
              <button
                v-for="d in days"
                :key="d.slice(5)"
                type="button"
                class="uv-habit-day"
                :data-day="d"
                :tabindex="d === stop ? 0 : -1"
                :aria-current="d === today ? 'date' : undefined"
                :aria-disabled="d > today || undefined"
                :aria-label="[full(d), about(d), eOf(d)?.note].filter(Boolean).join(', ')"
                :data-away="(d <= today && away(d) && true) || undefined"
                :data-off="(lit && !inside(d)) || undefined"
                :data-open="d === editing || undefined"
                :data-pop="d === popped || undefined"
                :style="
                  {
                    gridColumn: wOf(d) + 1,
                    gridRow: (((ms(d) - ms(first)) / DAY + lead) % 7) + 1,
                    '--w': wOf(d),
                    ...(eOf(d) ? { '--c': `var(--l${level(eOf(d)!.value)})` } : {}),
                  } as CSSProperties
                "
              ></button>
            </div>
          </div>
        </div>
        <div class="uv-habit-under">
          <span :id="`${id}-hint`">{{ t.hint }}</span>
          <div>
            <span>0</span><i></i
            ><button
              v-for="(c, i) in [0, ...cuts]"
              :key="i"
              type="button"
              v-bind="light(`level ${i + 1}`)"
              :aria-label="t.level(amount(c), i < 3 ? number(cuts[i]) : null)"
              :title="t.level(amount(c), i < 3 ? number(cuts[i]) : null)"
            >
              <i :style="{ '--c': `var(--l${i + 1})` }"></i></button
            ><span>{{ number(cuts[2]) }}+ {{ habit.unit }}</span
            ><template v-if="habit.away?.length"
              ><i data-away=""></i><span>{{ t.away }}</span></template
            >
          </div>
        </div>
      </div>
      <div class="uv-habit-sums">
        <p>
          <b>{{ t.byMonth(habit.name) }}</b><span>{{
            !top
              ? t.nothing
              : month === null
                ? t.best(months[peak].name, amount(top, whole(top)))
                : `${months[month].name}: ${months[month].n ? t.onDays(amount(months[month].sum, whole(months[month].sum)), months[month].n) : t.nothing}`
          }}</span>
        </p>
        <div class="uv-habit-cols" :style="cols" :data-month="month ?? undefined">
          <button
            v-for="(m, i) in months"
            :key="i"
            type="button"
            class="uv-habit-month"
            :disabled="m.from > today"
            v-bind="light(`month ${i}`, m.from)"
            :data-at="i === month || undefined"
            :data-peak="(top > 0 && i === peak) || undefined"
            :aria-label="`${m.name}: ${m.from > today ? t.future : m.n ? t.onDays(amount(m.sum), m.n) : t.nothing}`"
            :style="{ gridColumn: `${week(m.from) + 1} / ${week(m.to) + 1}`, '--h': `${m.sum ? Math.max(2, (m.sum / top) * 80) : 0}%` }"
          >
            <span
              ><i></i
              ><b
                ><template v-if="m.sum">{{ number(m.sum, whole(m.sum)) }}</template></b
              ></span
            >{{ m.short }}
          </button>
        </div>
      </div>
    </div>
    <div
      v-if="tip"
      class="uv-habit-tip"
      aria-hidden="true"
      :style="{ left: `${tip.x}px`, bottom: `${tip.y}px`, transform: `translateX(-${tip.side}%)` }"
    >
      <small
        >{{ full(tip.day) }}<template v-if="tip.day === today">{{ `, ${t.today}` }}</template></small
      ><template v-if="tip.day <= today && has(log, tip.day)"
        ><b>{{ about(tip.day) }}</b
        ><span>{{ log[tip.day].note }}</span></template
      ><span v-else>{{ about(tip.day) }}</span>
    </div>
    <Editor
      v-if="editing"
      :key="editing"
      :habit="habit"
      :entry="has(log, editing) ? log[editing] : undefined"
      :title="full(editing)"
      :t="t"
      :amount="amount"
      :anchor="() => square(editing)"
      :save="(entry) => save(editing, entry)"
      :close="() => (editing = '')"
    />
    <div class="uv-habit-sr" aria-live="polite">
      <template v-if="said">{{ t.saved(full(said.day), said.amount, current.n) }}</template>
    </div>
  </section>
</template>
