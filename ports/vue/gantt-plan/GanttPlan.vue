<script setup lang="ts">
/**
 * Project timeline you can drag. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <GanttPlan title="Move" :tasks="tasks" @change="(v) => (tasks = v)" today="2027-03-10" due="2027-03-29" />
 *
 * Drag a bar to move it or its end to stretch it: everything that waits for it moves too, and `onChange` gets
 * the new list once, when you let go. Arrow keys move a bar, Shift with arrows stretches it, Escape drops a drag.
 * Dates are plain "YYYY-MM-DD" days, never local times, so no time zone can shift them.
 * The chain of tasks that sets the finish date is marked with `--uv-accent`.
 */
import { computed, ref, shallowRef, type CSSProperties } from "vue";
import { day, DAY, findChain, LANE, read, reschedule, type Row, type Task, words } from "./gantt-plan";
import "./gantt-plan.css";

const {
  tasks,
  onChange,
  title,
  today,
  due,
  from,
  dayWidth = 20,
  weekStart = 1,
  weekend = [6, 0],
  locale = "en-GB",
  labels,
} = defineProps<{
  tasks: Task[];
  onChange: (tasks: Task[]) => void;
  title?: string;
  today?: string;
  /** the finish you promised; the header says how late or early the plan is */
  due?: string;
  /** first day shown, and the earliest a task can start. Default: the start of the first task's week */
  from?: string;
  /** pixels a day takes before zooming */
  dayWidth?: number;
  /** 0 is Sunday, 1 Monday */
  weekStart?: number;
  weekend?: number[];
  locale?: string;
  labels?: Partial<typeof words>;
}>();

const t = computed(() => ({ ...words, ...labels }));
const size = ref(dayWidth);
const past = shallowRef<Task[][]>([]);
const said = ref("");
const drag = shallowRef<{ id: string; x: number; flip: number; stretch: boolean; by: number } | null>(null);
/* kept from the first render, so moving the first task later does not pull the calendar along */
const origin = ref(Math.min(...tasks.map((k) => day(k.start))));

const begins = computed(() => Math.min(origin.value, ...tasks.map((k) => day(k.start))));
const first = computed(() => (from ? day(from) : begins.value - ((new Date(begins.value * DAY).getUTCDay() - weekStart + 7) % 7)));
const shown = computed(() => (drag.value?.by ? reschedule(tasks, drag.value.id, drag.value.by, drag.value.stretch, first.value) : tasks));
const rows = computed(() => shown.value.map(read));
const byId = computed(() => new Map(rows.value.map((r, i) => [r.id, { ...r, i }])));
const hot = computed(() => findChain(rows.value));
const total = computed(() => Math.max(42, Math.ceil((Math.max(first.value, ...rows.value.map((r) => r.s + r.n)) - first.value + 7) / 7) * 7));
const finish = computed(() => Math.max(...rows.value.map((r) => (r.n ? r.s + r.n - 1 : r.s))));
const slip = computed(() => (due ? finish.value - day(due) : 0));
const now = computed(() => (today ? day(today) - first.value : -1));

const date = (n: number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(n * DAY);
const when = (r: Row) => t.value.range(date(r.s), date(r.s + Math.max(0, r.n - 1)));
const tell = (list: Task[], id: string) => {
  const r = read(list.find((k) => k.id === id)!);
  return `${r.name}: ${when(r)}`;
};

function commit(next: Task[], id: string) {
  said.value = tell(next, id);
  if (next.every((k, i) => k === tasks[i])) return;
  past.value = [...past.value.slice(-49), tasks];
  onChange(next);
}
function undo() {
  const last = past.value.at(-1);
  if (!last) return;
  /* only the dates go back: a name or a task changed elsewhere in the meantime stays */
  const old = new Map(last.map((k) => [k.id, k]));
  past.value = past.value.slice(0, -1);
  said.value = "";
  onChange(
    tasks.map((k) => {
      const o = old.get(k.id);
      return o ? { ...k, start: o.start, end: o.end } : k;
    }),
  );
}

/* shared by bars and by milestones that can move */
const grip = (r: Row) => ({
  onPointerdown: (e: PointerEvent) => {
    if (e.button) return;
    (e.currentTarget as HTMLButtonElement).focus(); /* Safari does not focus a clicked button */
    (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
    const flip = getComputedStyle(e.currentTarget as HTMLButtonElement).direction === "rtl" ? -1 : 1;
    drag.value = { id: r.id, x: e.clientX, flip, stretch: (e.target as Element).tagName === "I", by: 0 };
  },
  onPointermove: (e: PointerEvent) => {
    if (!drag.value) return;
    const by = Math.round(((e.clientX - drag.value.x) * drag.value.flip) / size.value);
    if (by !== drag.value.by) drag.value = { ...drag.value, by };
  },
  onPointerup: () => {
    if (drag.value?.by) commit(shown.value, r.id);
    drag.value = null;
  },
  onLostpointercapture: () => (drag.value = null),
  onKeydown: (e: KeyboardEvent) => {
    if (e.key === "Escape" && drag.value) {
      drag.value = null;
      return;
    }
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || drag.value) return;
    e.preventDefault();
    commit(
      reschedule(tasks, r.id, getComputedStyle(e.currentTarget as HTMLButtonElement).direction === "rtl" ? -step : step, e.shiftKey, first.value),
      r.id,
    );
  },
});

const pOf = (a: string) => byId.value.get(a);
const waitsOf = (r: Row) => (r.after ?? []).flatMap((a) => byId.value.get(a)?.name ?? []);
const labelOf = (r: Row) =>
  [r.name, r.who, when(r), r.n && t.value.days(r.n), waitsOf(r).length && t.value.after(waitsOf(r)), hot.value.has(r.id) && t.value.critical]
    .filter(Boolean)
    .join(", ");
const lookOf = (r: Row) => ({
  "data-hot": hot.value.has(r.id) || undefined,
  "data-held": drag.value?.id === r.id || undefined,
  "aria-label": labelOf(r),
  style: {
    "--x": `${(r.s - first.value + (r.n ? 0 : 0.5)) * size.value}px`,
    "--w": `${r.n * size.value}px`,
    "--p": `${(r.done ?? 0) * 100}%`,
    "--c": r.color ?? "#2f5f86",
  } as CSSProperties,
});
</script>

<template>
  <div
    class="uv-gant"
    @keydown="
      (e) => {
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        }
      }
    "
  >
    <div class="uv-gant-head">
      <h2 v-if="title">{{ title }}</h2>
      <p v-if="rows.length" aria-live="polite">
        {{ t.finish }}
        <b
          ><bdi>{{ date(finish) }}</bdi></b
        ><template v-if="slip"
          >, <em v-if="slip > 0">{{ t.late(slip) }}</em><template v-else>{{ t.late(slip) }}</template></template
        >
      </p>
      <p v-else>{{ t.empty }}</p>
    </div>
    <div v-if="rows.length" class="uv-gant-wrap">
      <div class="uv-gant-board" :style="{ width: `calc(var(--_name) + ${total * size}px)` }">
        <div class="uv-gant-days" aria-hidden="true">
          <span v-for="(_, w) in total / 7" :key="w" :style="{ '--x': `${w * 7 * size}px` }"
            ><bdi>{{ date(first + w * 7) }}</bdi></span
          ><b v-if="now >= 0 && now < total" :style="{ '--x': `${(now + 0.5) * size}px` }">{{ t.today }}</b>
        </div>
        <svg :width="total * size" :height="rows.length * LANE" aria-hidden="true">
          <template v-for="(_, d) in total" :key="d">
            <rect v-if="weekend.includes(new Date((first + d) * DAY).getUTCDay())" :x="d * size" :width="size" height="100%" />
          </template>
          <template v-for="(r, i) in rows" :key="i">
            <template v-for="a in r.after ?? []" :key="`${a} ${r.id}`">
              <path
                v-if="pOf(a) && pOf(a)!.i !== i"
                :data-hot="(hot.has(a) && hot.has(r.id) && pOf(a)!.s + pOf(a)!.n >= r.s) || undefined"
                :d="`M${(pOf(a)!.s + pOf(a)!.n - first + (pOf(a)!.n ? 0 : 0.5)) * size} ${pOf(a)!.i * LANE + 20.5}h6V${pOf(a)!.i * LANE + 20.5 + (i > pOf(a)!.i ? 21 : -21)}H${(r.n ? (r.s - first) * size : (r.s - first + 0.5) * size - 12) - 7}V${i * LANE + 20.5}h7`"
              />
            </template>
          </template>
        </svg>
        <div v-if="now >= 0 && now < total" class="uv-gant-now" :style="{ '--x': `${(now + 0.5) * size}px` }"></div>
        <ul>
          <li v-for="r in rows">
            <div class="uv-gant-name">
              <span :title="r.name">{{ r.name }}</span><small v-if="r.who">{{ r.who }}</small>
            </div>
            <button v-if="r.n" type="button" class="uv-gant-bar" v-bind="{ ...lookOf(r), ...grip(r) }">
              <bdi>{{ t.days(r.n) }}</bdi><i></i></button
            ><span v-else-if="waitsOf(r).length" role="img" class="uv-gant-flag" v-bind="lookOf(r)"></span
            ><button v-else type="button" class="uv-gant-flag" v-bind="{ ...lookOf(r), ...grip(r) }"></button>
          </li>
        </ul>
      </div>
    </div>
    <div class="uv-gant-foot">
      <span aria-live="polite">{{ (drag?.by ? tell(shown, drag.id) : said) || t.hint }}</span>
      <div>
        <button type="button" :aria-disabled="!past.length" @click="undo">{{ t.undo }}</button><button
          type="button"
          :aria-label="t.zoomOut"
          @click="size = Math.max(14, size - 5)"
        >
          −</button
        ><button type="button" :aria-label="t.zoomIn" @click="size = Math.min(48, size + 5)">+</button>
      </div>
    </div>
  </div>
</template>
