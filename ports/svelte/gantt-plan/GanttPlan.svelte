<script lang="ts">
  /**
   * Project timeline you can drag. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <GanttPlan title="Move" {tasks} onChange={(v) => (tasks = v)} today="2027-03-10" due="2027-03-29" />
   *
   * Drag a bar to move it or its end to stretch it: everything that waits for it moves too, and `onChange` gets
   * the new list once, when you let go. Arrow keys move a bar, Shift with arrows stretches it, Escape drops a drag.
   * Dates are plain "YYYY-MM-DD" days, never local times, so no time zone can shift them.
   * The chain of tasks that sets the finish date is marked with `--uv-accent`.
   */
  import { untrack } from "svelte";
  import { day, DAY, findChain, LANE, read, reschedule, type Row, type Task, words } from "./gantt-plan";
  import { toCss } from "./style";
  import "./gantt-plan.css";

  let {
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
  }: {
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
  } = $props();

  const t = $derived({ ...words, ...labels });
  let size = $state(untrack(() => dayWidth));
  let past = $state.raw<Task[][]>([]);
  let said = $state("");
  let drag = $state.raw<{ id: string; x: number; flip: number; stretch: boolean; by: number } | null>(null);
  /* kept from the first render, so moving the first task later does not pull the calendar along */
  let origin = $state(untrack(() => Math.min(...tasks.map((k) => day(k.start)))));

  const begins = $derived(Math.min(origin, ...tasks.map((k) => day(k.start))));
  const first = $derived(from ? day(from) : begins - ((new Date(begins * DAY).getUTCDay() - weekStart + 7) % 7));
  const shown = $derived(drag?.by ? reschedule(tasks, drag.id, drag.by, drag.stretch, first) : tasks);
  const rows = $derived(shown.map(read));
  const byId = $derived(new Map(rows.map((r, i) => [r.id, { ...r, i }])));
  const hot = $derived(findChain(rows));
  const total = $derived(Math.max(42, Math.ceil((Math.max(first, ...rows.map((r) => r.s + r.n)) - first + 7) / 7) * 7));
  const finish = $derived(Math.max(...rows.map((r) => (r.n ? r.s + r.n - 1 : r.s))));
  const slip = $derived(due ? finish - day(due) : 0);
  const now = $derived(today ? day(today) - first : -1);

  const date = (n: number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(n * DAY);
  const when = (r: Row) => t.range(date(r.s), date(r.s + Math.max(0, r.n - 1)));
  const tell = (list: Task[], id: string) => {
    const r = read(list.find((k) => k.id === id)!);
    return `${r.name}: ${when(r)}`;
  };

  function commit(next: Task[], id: string) {
    said = tell(next, id);
    if (next.every((k, i) => k === tasks[i])) return;
    past = [...past.slice(-49), tasks];
    onChange(next);
  }
  function undo() {
    const last = past.at(-1);
    if (!last) return;
    /* only the dates go back: a name or a task changed elsewhere in the meantime stays */
    const old = new Map(last.map((k) => [k.id, k]));
    past = past.slice(0, -1);
    said = "";
    onChange(
      tasks.map((k) => {
        const o = old.get(k.id);
        return o ? { ...k, start: o.start, end: o.end } : k;
      }),
    );
  }

  /* shared by bars and by milestones that can move */
  const grip = (r: Row) => ({
    onpointerdown: (e: PointerEvent) => {
      if (e.button) return;
      (e.currentTarget as HTMLButtonElement).focus(); /* Safari does not focus a clicked button */
      (e.currentTarget as HTMLButtonElement).setPointerCapture(e.pointerId);
      const flip = getComputedStyle(e.currentTarget as HTMLButtonElement).direction === "rtl" ? -1 : 1;
      drag = { id: r.id, x: e.clientX, flip, stretch: (e.target as Element).tagName === "I", by: 0 };
    },
    onpointermove: (e: PointerEvent) => {
      if (!drag) return;
      const by = Math.round(((e.clientX - drag.x) * drag.flip) / size);
      if (by !== drag.by) drag = { ...drag, by };
    },
    onpointerup: () => {
      if (drag?.by) commit(shown, r.id);
      drag = null;
    },
    onlostpointercapture: () => (drag = null),
    onkeydown: (e: KeyboardEvent) => {
      if (e.key === "Escape" && drag) {
        drag = null;
        return;
      }
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step || drag) return;
      e.preventDefault();
      commit(
        reschedule(tasks, r.id, getComputedStyle(e.currentTarget as HTMLButtonElement).direction === "rtl" ? -step : step, e.shiftKey, first),
        r.id,
      );
    },
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="uv-gant"
  onkeydown={(e) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
      e.preventDefault();
      undo();
    }
  }}
>
  <div class="uv-gant-head">
    {#if title}<h2>{title}</h2>{/if}{#if rows.length}<p aria-live="polite">
        {t.finish} <b><bdi>{date(finish)}</bdi></b>{#if slip}, {#if slip > 0}<em>{t.late(slip)}</em>{:else}{t.late(slip)}{/if}{/if}
      </p>{:else}<p>{t.empty}</p>{/if}
  </div>
  {#if rows.length}<div class="uv-gant-wrap">
      <div class="uv-gant-board" style:width={`calc(var(--_name) + ${total * size}px)`}>
        <div class="uv-gant-days" aria-hidden="true">
          {#each { length: total / 7 } as _, w}<span style:--x={`${w * 7 * size}px`}>
              <bdi>{date(first + w * 7)}</bdi>
            </span>{/each}{#if now >= 0 && now < total}<b style:--x={`${(now + 0.5) * size}px`}>{t.today}</b>{/if}
        </div>
        <svg width={total * size} height={rows.length * LANE} aria-hidden="true">
          {#each { length: total } as _, d}{#if weekend.includes(new Date((first + d) * DAY).getUTCDay())}<rect
                x={d * size}
                width={size}
                height="100%"
              />{/if}{/each}{#each rows as r, i}{#each r.after ?? [] as a (`${a} ${r.id}`)}{const p = $derived(byId.get(a))}{const x1 = $derived(
                (p!.s + p!.n - first + (p!.n ? 0 : 0.5)) * size,
              )}{const y1 = $derived(p!.i * LANE + 20.5)}{const x2 = $derived(
                r.n ? (r.s - first) * size : (r.s - first + 0.5) * size - 12,
              )}{#if p && p.i !== i}<path
                  data-hot={(hot.has(a) && hot.has(r.id) && p.s + p.n >= r.s) || undefined}
                  d={`M${x1} ${y1}h6V${y1 + (i > p.i ? 21 : -21)}H${x2 - 7}V${i * LANE + 20.5}h7`}
                />{/if}{/each}{/each}
        </svg>{#if now >= 0 && now < total}<div class="uv-gant-now" style:--x={`${(now + 0.5) * size}px`}></div>{/if}
        <ul>
          {#each rows as r}{const waits = $derived((r.after ?? []).flatMap((a) => byId.get(a)?.name ?? []))}{const label = $derived(
              [r.name, r.who, when(r), r.n && t.days(r.n), waits.length && t.after(waits), hot.has(r.id) && t.critical].filter(Boolean).join(", "),
            )}{const look = $derived({
              "data-hot": hot.has(r.id) || undefined,
              "data-held": drag?.id === r.id || undefined,
              "aria-label": label,
              style: toCss({
                "--x": `${(r.s - first + (r.n ? 0 : 0.5)) * size}px`,
                "--w": `${r.n * size}px`,
                "--p": `${(r.done ?? 0) * 100}%`,
                "--c": r.color ?? "#2f5f86",
              }),
            })}
            <li>
              <div class="uv-gant-name">
                <span title={r.name}>{r.name}</span>{#if r.who}<small>{r.who}</small>{/if}
              </div>
              {#if r.n}<button type="button" class="uv-gant-bar" {...look} {...grip(r)}>
                  <bdi>{t.days(r.n)}</bdi><i></i>
                </button>{:else if waits.length}<span role="img" class="uv-gant-flag" {...look}></span>{:else}<button
                  type="button"
                  class="uv-gant-flag"
                  {...look}
                  {...grip(r)}
                ></button>{/if}
            </li>{/each}
        </ul>
      </div>
    </div>{/if}
  <div class="uv-gant-foot">
    <span aria-live="polite">{(drag?.by ? tell(shown, drag.id) : said) || t.hint}</span>
    <div>
      <button type="button" aria-disabled={!past.length} onclick={undo}>{t.undo}</button><button
        type="button"
        aria-label={t.zoomOut}
        onclick={() => (size = Math.max(14, size - 5))}
      >
        −
      </button><button type="button" aria-label={t.zoomIn} onclick={() => (size = Math.min(48, size + 5))}>+</button>
    </div>
  </div>
</div>
