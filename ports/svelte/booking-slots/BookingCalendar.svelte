<script lang="ts">
  /**
   * Appointment picker. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <BookingCalendar today={new Date()} getFree={(day) => free[isoDay(day)] ?? []} onBook={(start, minutes) => save(start, minutes)} />
   *
   * `getFree` returns the day in quarter hours from `opens`, true where nothing is booked. The bar
   * under each day shows how much is left. Arrow keys move by day and week, Page Up and Down by four
   * weeks, and closed days are skipped. `locale` sets the language of every date.
   */
  import { untrack } from "svelte";
  import { addDays, monthOf, sameDay, type Zone } from "./booking-slots";
  import "./booking-slots.css";

  let {
    today,
    getFree,
    onBook,
    opens = 9 * 60,
    lengths = [15, 30, 60],
    zones,
    locale = "en",
    weekStart = 0,
    start = today,
  }: {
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
  } = $props();

  let month = $state.raw(untrack(() => monthOf(start)));
  let day = $state.raw(untrack(() => start));
  let length = $state(untrack(() => lengths[Math.min(1, lengths.length - 1)]));
  let time = $state<number | null>(null);
  let zone = $state(0);
  let grid = $state<HTMLTableSectionElement>();
  let refocus = false;

  const text = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o).format(d);
  const free = (d: Date) => (d < today && !sameDay(d, today) ? [] : getFree(d));
  /* every start where the whole visit fits */
  const starts = (d: Date) => {
    const f = free(d),
      n = length / 15,
      out: number[] = [];
    for (let q = 0; q + n <= f.length; q += n) if (f.slice(q, q + n).every(Boolean)) out.push(opens + q * 15);
    return out;
  };
  const clock = (m: number) => text(new Date(2000, 0, 1, 0, m + (zones?.[zone].offset ?? 0) * 60), { hour: "numeric", minute: "2-digit" });

  /* a day chosen by keyboard may be in another month, so its button exists only after the render */
  $effect(() => {
    void day;
    if (refocus) grid?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    refocus = false;
  });

  function choose(d: Date) {
    day = d;
    time = null;
    month = monthOf(d);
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

  const lead = $derived((month.getDay() - weekStart + 7) % 7);
  const count = $derived(new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate());
  const cells: (Date | null)[] = $derived([...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => addDays(month, i))]);
  const weeks = $derived(Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7)));
  const shown = $derived(cells.some((d) => d && sameDay(d, day) && starts(d).length));
  const entry = $derived(shown ? day : cells.find((d) => d && starts(d).length));
  const open = $derived(starts(day));
  const parts = $derived(
    [
      { name: "Morning", times: open.filter((m) => m < 720) },
      { name: "Afternoon", times: open.filter((m) => m >= 720) },
    ].filter((p) => p.times.length),
  );
  const turn = (n: number) => (month = new Date(month.getFullYear(), month.getMonth() + n, 1));
</script>

<div class="uv-book">
  <div class="uv-book-in">
    <section class="uv-book-cal">
      <div class="uv-book-top">
        <h2 aria-live="polite">{text(month, { month: "long", year: "numeric" })}</h2>
        <div>
          <button type="button" aria-label="Previous month" disabled={month <= monthOf(today)} onclick={() => turn(-1)}>
            <svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg>
          </button><button type="button" aria-label="Next month" onclick={() => turn(1)}>
            <svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            {#each Array.from({ length: 7 }, (_, i) => new Date(2000, 0, 2 + weekStart + i)) as d (d.getDay())}<th
                scope="col"
                aria-label={text(d, { weekday: "long" })}
              >
                {text(d, { weekday: "short" })}
              </th>{/each}
          </tr>
        </thead><tbody bind:this={grid}>
          {#each weeks as week, w}<tr>
              {#each week as d, i}{const f = $derived(free(d!))}{const share = $derived(f.length ? f.filter(Boolean).length / f.length : 0)}{const n =
                  $derived(starts(d!).length)}{#if !d}<td></td>{:else}<td>
                    <button
                      type="button"
                      class="uv-book-day"
                      disabled={!n}
                      data-few={share < 0.35 || undefined}
                      aria-current={sameDay(d, today) ? "date" : undefined}
                      aria-pressed={sameDay(d, day)}
                      tabindex={entry && sameDay(d, entry) ? 0 : -1}
                      style:--free={share}
                      aria-label={`${text(d, { weekday: "long", day: "numeric", month: "long" })}, ${n} times free`}
                      onclick={() => choose(d)}
                      onkeydown={(e) => onKeyDown(e, d)}
                    >
                      {text(d, { day: "numeric" })}
                    </button>
                  </td>{/if}{/each}
            </tr>{/each}
        </tbody>
      </table>
    </section>
    <section class="uv-book-side">
      <h3>{text(day, { weekday: "long", day: "numeric", month: "long" })}</h3>
      <div class="uv-book-len" role="group" aria-label="Visit length">
        {#each lengths as l (l)}<button
            type="button"
            aria-pressed={l === length}
            onclick={() => {
              length = l;
              time = null;
            }}
          >
            {l} min
          </button>{/each}
      </div>
      <div class="uv-book-times">
        {#if !parts.length}<p>No gap that long. Try a shorter visit.</p>{/if}{#each parts as p (p.name)}<p>
            {p.name}{#if zone}{` in ${zones![0].name}`}{/if}
          </p>
          {#each p.times as m (m)}<button type="button" aria-pressed={m === time} onclick={() => (time = m)}>{clock(m)}</button>{/each}{/each}
      </div>
      {#if zones}<label>
          Times shown in<select value={zone} onchange={(e) => (zone = Number(e.currentTarget.value))}>
            {#each zones as z, i (z.name)}<option value={i}>{z.name}</option>{/each}
          </select>
        </label>{/if}<button
        type="button"
        class="uv-book-go"
        disabled={time === null}
        onclick={() => onBook(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, time!), length)}
      >
        {time === null ? "Pick a time" : `Book ${clock(time)}`}
      </button>
    </section>
  </div>
</div>
