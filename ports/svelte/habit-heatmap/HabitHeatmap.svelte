<script lang="ts">
  /**
   * Habit heatmap. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <HabitHeatmap today="2026-12-06" habits={[{ id: "run", name: "Run", unit: "km", log: { "2026-12-05": { value: 8, note: "Hills" } } }]}
   *     onLog={async (habit, day, entry) => { await save(habit, day, entry); reload(); }} />
   *
   * A year of a habit, one square a day. `onLog` gets a new entry, or null for a cleared day; put it into `log`
   * yourself. If it throws, the message shows in the editor. Without `onLog` the year is read only.
   * Days are plain "YYYY-MM-DD", never local times. A value of 0 counts as not logged.
   */
  import { untrack } from "svelte";
  import { bring, DAY, type Entry, has, iso, ms, quarters, RAMP, shift, streaks, words, type Words } from "./habit-heatmap";
  import RichText from "./RichText.svelte";
  import type { Habit } from "./types";
  import { toCss } from "./style";
  import Editor from "./Editor.svelte";
  import "./habit-heatmap.css";

  let {
    habits,
    today,
    onLog,
    defaultHabit,
    weekStart = 1,
    locale = "en-GB",
    labels,
  }: {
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
  } = $props();

  const t = $derived({ ...words, ...labels });
  const id = $props.id();
  let picked = $state(untrack(() => defaultHabit ?? habits[0].id));
  let year = $state(untrack(() => Number(today.slice(0, 4))));
  let cursor = $state(untrack(() => shift(today, -1)));
  let tip = $state.raw<{ day: string; x: number; y: number; side: number } | null>(null);
  /* what lights up while the rest dims: "current", "longest", "level 2" or "month 5" */
  let held = $state("");
  let over = $state("");
  let editing = $state("");
  let popped = $state("");
  let said = $state.raw<{ day: string; amount: string | null } | null>(null);
  let root = $state<HTMLElement>();

  const habit = $derived(habits.find((h) => h.id === picked) ?? habits[0]);
  const { log } = $derived(habit);
  const cuts = $derived(habit.cuts ?? quarters(log));
  const colors = $derived(habit.colors ?? RAMP!);
  const level = (v: number) => 1 + cuts.filter((c) => v >= c).length;
  const text = (day: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o }).format(ms(day));
  const number = (v: number, digits = 2) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(v);
  const amount = (v: number, digits?: number) => `${number(v, digits)} ${v === 1 ? (habit.unitOne ?? habit.unit) : habit.unit}`;
  const brief = (day: string) => text(day, { day: "numeric", month: "short" });
  /* two parts, because browsers and Node do not agree on the comma between them */
  const weekday = $derived(new Intl.DateTimeFormat(locale, { timeZone: "UTC", weekday: "long" }));
  const date = $derived(new Intl.DateTimeFormat(locale, { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }));
  const full = (day: string) => `${weekday.format(ms(day))} ${date.format(ms(day))}`;

  /* the year */
  const first = $derived(`${year}-01-01`);
  const last = $derived(`${year}-12-31`);
  const lead = $derived((new Date(ms(first)).getUTCDay() - weekStart + 7) % 7);
  const count = $derived((ms(last) - ms(first)) / DAY + 1);
  const days = $derived(Array.from({ length: count }, (_, i) => shift(first, i)));
  const week = (day: string) => Math.floor(((ms(day) - ms(first)) / DAY + lead) / 7);
  const cols = $derived({ "--cols": week(last) + 1 } as Record<string, string | number>);
  const thisYear = $derived(Number(today.slice(0, 4)));
  const oldest = $derived(Math.min(thisYear, ...habits.flatMap((h) => Object.keys(h.log).map((d) => Number(d.slice(0, 4))))));
  const stop = $derived(cursor.startsWith(`${year}-`) ? cursor : last < today ? last : today);

  /* the figures */
  const done = $derived(days.filter((d) => d <= today && has(log, d)));
  const total = $derived(done.reduce((s, d) => s + log[d].value, 0));
  const passed = $derived(Math.max(1, days.filter((d) => d <= today).length));
  const { current, longest } = $derived(streaks(log, today, year));
  const months = $derived(
    Array.from({ length: 12 }, (_, m) => {
      const from = iso(Date.UTC(year, m, 1)),
        to = iso(Date.UTC(year, m + 1, 0)),
        hit = done.filter((d) => d >= from && d <= to);
      return {
        from,
        to,
        n: hit.length,
        sum: hit.reduce((s, d) => s + log[d].value, 0),
        name: text(from, { month: "long" }),
        short: text(from, { month: "short" }),
      };
    }),
  );
  const top = $derived(Math.max(...months.map((m) => m.sum)));
  const peak = $derived(months.findIndex((m) => m.sum === top));
  const whole = (v: number) => (v >= 100 ? 0 : 2);

  const lit = $derived(over || held);
  const [kind, nth] = $derived(lit.split(" "));
  const inside = (d: string) =>
    kind === "level"
      ? has(log, d) && level(log[d].value) === Number(nth)
      : kind === "month"
        ? Number(d.slice(5, 7)) - 1 === Number(nth)
        : kind === "current"
          ? d >= current.from && d <= current.to
          : d >= longest.from && d <= longest.to;
  const month = $derived(kind === "month" ? Number(nth) : tip ? Number(tip.day.slice(5, 7)) - 1 : null);
  const away = (d: string) => (has(log, d) ? undefined : habit.away?.find((a) => d >= a.from && d <= a.to));
  const about = (d: string) => (d > today ? t.future : has(log, d) ? amount(log[d].value) : (away(d)?.note ?? t.notLogged));

  const square = (d: string) => root?.querySelector<HTMLElement>(`[data-day="${d}"]`);
  $effect(() => bring(root!, today));

  function show(d: string) {
    const box = root!.getBoundingClientRect(),
      s = square(d)!.getBoundingClientRect(),
      x = s.left + s.width / 2 - box.left;
    tip = { day: d, x, y: box.bottom - s.top + 8, side: (x / box.width) * 100 };
  }
  const press = (key: string, day: string, from: Element) => {
    const wasHeld = held;
    held = wasHeld === key ? "" : key;
    over = "";
    if (wasHeld !== key && day) bring(from, day);
  };
  /* hovering previews what pressing keeps */
  const light = (key: string, day = "") => ({
    "aria-pressed": held === key,
    onclick: (e: MouseEvent) => press(key, day, e.currentTarget as Element),
    onpointerenter: (e: PointerEvent) => e.pointerType === "mouse" && (over = key),
    onpointerleave: () => (over = ""),
  });
  const reset = () => {
    held = "";
    over = "";
    tip = null;
    popped = "";
  };

  function onDayKey(e: KeyboardEvent) {
    const from = (e.target as HTMLElement).dataset.day;
    if (!from) return;
    const flip = getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1,
      m = months[Number(from.slice(5, 7)) - 1];
    const step = { ArrowLeft: -7 * flip, ArrowRight: 7 * flip, ArrowUp: -1, ArrowDown: 1 }[e.key];
    let to = step ? shift(from, step) : e.key === "Home" ? m.from : e.key === "End" ? m.to : "";
    if (!to) return;
    e.preventDefault();
    if (to > today) to = e.key === "End" ? today : from;
    if (to < first || to > last) return;
    cursor = to;
    square(to)?.focus();
  }
  async function save(day: string, entry: Entry | null) {
    await onLog?.(habit.id, day, entry);
    editing = "";
    popped = day;
    said = { day, amount: entry && amount(entry.value) };
  }

  const vars = $derived(Object.fromEntries(colors.map((c, i) => [`--l${i + 1}`, c])) as Record<string, string | number>);
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  class="uv-habit"
  bind:this={root}
  aria-label={habit.name}
  style={toCss(vars)}
  onkeydown={(e) => {
    if (e.key === "Escape" && !editing) {
      tip = null;
      held = "";
    }
  }}
>
  <div class="uv-habit-in">
    <div class="uv-habit-top">
      {#if habits.length > 1}<fieldset class="uv-habit-pick">
          <legend class="uv-habit-sr">{t.habit}</legend>{#each habits as h (h.id)}<label>
              <input
                type="radio"
                name={`${id}-habit`}
                checked={h === habit}
                onchange={() => {
                  picked = h.id;
                  reset();
                }}
              /><RichText of={h.icon} />{h.name}
            </label>{/each}
        </fieldset>{/if}
      <div class="uv-habit-act">
        {#if oldest < thisYear}<select
            aria-label={t.year}
            value={year}
            onchange={(e) => {
              year = Number(e.currentTarget.value);
              reset();
            }}
          >
            {#each { length: thisYear - oldest + 1 } as _, i}<option>{thisYear - i}</option>{/each}
          </select>{/if}{#if onLog}<button
            type="button"
            class="uv-habit-go"
            onclick={() => {
              year = thisYear;
              cursor = today;
              editing = today;
            }}
          >
            {has(log, today) ? t.editToday : t.logToday}
          </button>{/if}
      </div>
    </div>
    <div class="uv-habit-figs">
      <button type="button" {...light("current", current.n ? current.from : "")}>
        <span>{t.current}</span><b><bdi>{current.n} <small>{t.dayUnit(current.n)}</small></bdi></b><span>
          <bdi>{current.n ? t.since(brief(current.from), current.open) : t.start}</bdi>
        </span>
      </button><button type="button" {...light("longest", longest.from)}>
        <span>{t.longest(year)}</span><b><bdi>{longest.n} <small>{t.dayUnit(longest.n)}</small></bdi></b><span>
          <bdi>{longest.n ? t.range(brief(longest.from), brief(longest.to)) : t.nothing}</bdi>
        </span>
      </button>
      <div>
        <span>{t.total}</span><b><bdi>{number(total, whole(total))} <small>{habit.unit}</small></bdi></b><span>
          <bdi>{done.length ? t.each(amount(total / done.length, 1)) : t.nothing}</bdi>
        </span>
      </div>
      <div><span>{t.logged}</span><b>{done.length}</b><span>{t.share(passed, Math.round((done.length / passed) * 100))}</span></div>
    </div>
    <div>
      <div class="uv-habit-scroll" onscroll={() => tip && (tip = null)}>
        <div class="uv-habit-plot">
          <div class="uv-habit-cols" style={toCss(cols)} aria-hidden="true">
            {#each months as m (m.from)}<span style:grid-column={`${week(m.from) + 1} / span 3`}>{m.short}</span>{/each}
          </div>
          <div class="uv-habit-week" aria-hidden="true">
            {#each days.slice(0, 7) as _, i}<span>
                {#if !(i % 2 || i > 4)}{text(iso(Date.UTC(2023, 0, 1 + weekStart + i)), { weekday: "short" })}{/if}
              </span>{/each}
          </div>
          <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
          <div
            class="uv-habit-cols"
            style={toCss(cols)}
            role="group"
            aria-label={t.days}
            aria-describedby={`${id}-hint`}
            onkeydown={onDayKey}
            onpointerleave={() => (tip = null)}
            onfocusout={() => (tip = null)}
            onpointerover={(e) => {
              const d = (e.target as HTMLElement).dataset.day;
              if (d && e.pointerType === "mouse") show(d);
            }}
            onfocusin={(e) => {
              if (e.currentTarget.matches(":focus-visible") && !editing) show(e.currentTarget.dataset.day!);
            }}
            onclick={(e) => {
              const d = (e.target as HTMLElement).dataset.day;
              if (!d || d > today) return;
              cursor = d;
              if (onLog) {
                tip = null;
                editing = d;
              } else show(d);
            }}
          >
            {#each days as d (d.slice(5))}{const e = $derived(d <= today && has(log, d) ? log[d] : null)}{const w = $derived(week(d))}<button
                type="button"
                class="uv-habit-day"
                data-day={d}
                tabindex={d === stop ? 0 : -1}
                aria-current={d === today ? "date" : undefined}
                aria-disabled={d > today || undefined}
                aria-label={[full(d), about(d), e?.note].filter(Boolean).join(", ")}
                data-away={(d <= today && away(d) && true) || undefined}
                data-off={(lit && !inside(d)) || undefined}
                data-open={d === editing || undefined}
                data-pop={d === popped || undefined}
                style={toCss({
                  gridColumn: w + 1,
                  gridRow: (((ms(d) - ms(first)) / DAY + lead) % 7) + 1,
                  "--w": w,
                  ...(e ? { "--c": `var(--l${level(e.value)})` } : {}),
                } as Record<string, string | number>)}
              ></button>{/each}
          </div>
        </div>
      </div>
      <div class="uv-habit-under">
        <span id={`${id}-hint`}>{t.hint}</span>
        <div>
          <span>0</span><i></i>{#each [0, ...cuts] as c, i}{const name = $derived(t.level(amount(c), i < 3 ? number(cuts[i]) : null))}<button
              type="button"
              {...light(`level ${i + 1}`)}
              aria-label={name}
              title={name}
            >
              <i style:--c={`var(--l${i + 1})`}></i>
            </button>{/each}<span>{number(cuts[2])}+ {habit.unit}</span>{#if habit.away?.length}<i data-away=""></i><span>{t.away}</span>{/if}
        </div>
      </div>
    </div>
    <div class="uv-habit-sums">
      <p>
        <b>{t.byMonth(habit.name)}</b><span>
          {!top
            ? t.nothing
            : month === null
              ? t.best(months[peak].name, amount(top, whole(top)))
              : `${months[month].name}: ${months[month].n ? t.onDays(amount(months[month].sum, whole(months[month].sum)), months[month].n) : t.nothing}`}
        </span>
      </p>
      <div class="uv-habit-cols" style={toCss(cols)} data-month={month ?? undefined}>
        {#each months as m, i}<button
            type="button"
            class="uv-habit-month"
            disabled={m.from > today}
            {...light(`month ${i}`, m.from)}
            data-at={i === month || undefined}
            data-peak={(top > 0 && i === peak) || undefined}
            aria-label={`${m.name}: ${m.from > today ? t.future : m.n ? t.onDays(amount(m.sum), m.n) : t.nothing}`}
            style:grid-column={`${week(m.from) + 1} / ${week(m.to) + 1}`}
            style:--h={`${m.sum ? Math.max(2, (m.sum / top) * 80) : 0}%`}
          >
            <span>
              <i></i><b>
                {#if m.sum}{number(m.sum, whole(m.sum))}{/if}
              </b>
            </span>{m.short}
          </button>{/each}
      </div>
    </div>
  </div>
  {#if tip}<div
      class="uv-habit-tip"
      aria-hidden="true"
      style:left={`${tip.x}px`}
      style:bottom={`${tip.y}px`}
      style:transform={`translateX(-${tip.side}%)`}
    >
      <small>
        {full(tip.day)}{#if tip.day === today}{`, ${t.today}`}{/if}
      </small>{#if tip.day <= today && has(log, tip.day)}<b>{about(tip.day)}</b><span>{log[tip.day].note}</span>{:else}<span>
          {about(tip.day)}
        </span>{/if}
    </div>{/if}{#if editing}{#key editing}<Editor
        {habit}
        entry={has(log, editing) ? log[editing] : undefined}
        title={full(editing)}
        {t}
        {amount}
        anchor={() => square(editing)}
        save={(entry) => save(editing, entry)}
        close={() => (editing = "")}
      />{/key}{/if}
  <div class="uv-habit-sr" aria-live="polite">
    {#if said}{t.saved(full(said.day), said.amount, current.n)}{/if}
  </div>
</section>
