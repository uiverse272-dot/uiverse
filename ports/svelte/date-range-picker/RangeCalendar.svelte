<script lang="ts">
  import { untrack, tick } from "svelte";
  import { type CalendarProps, type DateRange, firstOf, formatter, monthOf, shortDate, toDay, toIso, words } from "./date-range-picker";
  import "./date-range-picker.css";

  let {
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
  }: CalendarProps & {
    value: DateRange;
    onChange: (value: DateRange) => void;
    /** shows a Done button */
    onDone?: () => void;
    /** takes the focus to one end when it appears */
    focusOn?: "start" | "end";
  } = $props();

  const t = $derived({ ...words, ...text });
  const min = $derived(minDay ?? today);
  const max = $derived(maxDay ?? toIso(toDay(min) + 365));
  const first = $derived(toDay(min));
  const last = $derived(toDay(max));
  const start = $derived(value.start ? toDay(value.start) : null);
  const end = $derived(value.end ? toDay(value.end) : null);
  const flex = $derived(value.flex ?? 0);
  let at = $state(untrack(() => Math.min(last, (focusOn === "end" ? (end ?? (start === null ? null : start + minNights)) : start) ?? first)));
  let view = $state(untrack(() => monthOf(at)));
  let point = $state<number | null>(null);
  let warning = $state("");
  let months = $state<HTMLDivElement>();
  let refocus = untrack(() => Boolean(focusOn));
  /* a day reached by keyboard may be in another month, so its button exists only after the render */
  $effect(() => {
    void [
      value,
      focusOn,
      today,
      minDay,
      maxDay,
      unavailable,
      minNights,
      currency,
      locale,
      weekStart,
      flexible,
      text,
      at,
      view,
      point,
      warning,
    ]; /* after any change */
    /* a moment later, when a panel that is just opening can take the focus */
    if (refocus) tick().then(() => months?.querySelector<HTMLElement>('td [tabindex="0"]')?.focus());
    refocus = false;
  });

  const booked = (day: number) => (typeof unavailable === "function" ? unavailable(toIso(day)) : unavailable.includes(toIso(day)));
  const taken = (day: number) => day < first || day >= last || booked(day);
  const canStart = (day: number) => {
    for (let i = 0; i < minNights; i++) if (taken(day + i)) return false;
    return true;
  };
  const picking = $derived(start !== null && end === null);
  const latest = $derived.by(() => {
    let latest = start ?? 0;
    if (picking) while (!taken(latest)) latest++;
    return latest;
  });
  const canEnd = (day: number) => picking && day >= start! + minNights && day <= latest;
  const preview = $derived(point !== null && canEnd(point) ? point : null);
  const until = $derived(end ?? preview);

  const name = $derived(formatter(locale, { weekday: "long", day: "numeric", month: "long" }));
  const short = $derived(formatter(locale, shortDate));
  const number = $derived(formatter(locale, { day: "numeric" }));
  const title = $derived(formatter(locale, { month: "long", year: "numeric" }));
  const weekday = $derived(formatter(locale, { weekday: "long" }));
  const weekdayShort = $derived(formatter(locale, { weekday: "short" }));
  const coins = $derived(new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }));
  const total = $derived(
    start === null || until === null || !price
      ? 0
      : Array.from({ length: until - start }, (_, i) => price(toIso(start + i))).reduce((a, b) => a + b, 0),
  );
  const why = (day: number) => {
    if (picking && day > start! && day < start! + minNights) return t.minimum(minNights);
    if (canEnd(day)) return taken(day) ? t.leaveOnly : "";
    return canStart(day) ? "" : day < first || day > last ? t.outside : booked(day) ? t.booked : t.tooShort;
  };

  function pick(day: number) {
    at = day;
    point = null;
    warning = "";
    if (canEnd(day)) return onChange({ ...value, end: toIso(day) });
    if (picking && day === start) return onChange({ ...value, start: null });
    const no = why(day);
    if (no) warning = `${short(day)}: ${no}`;
    else onChange({ ...value, start: toIso(day), end: null });
  }
  /* a narrow panel hides the second month */
  const wide = () => Boolean(months?.querySelector<HTMLElement>("table + table")?.offsetParent);
  function turn(by: number) {
    const to = view + by;
    view = to;
    if (monthOf(at) !== to && !(wide() && monthOf(at) === to + 1)) at = Math.max(first, firstOf(to));
  }
  function onKeyDown(e: KeyboardEvent) {
    const flip = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1,
      column = (at + 4 - weekStart + 7) % 7;
    const addMonths = (n: number) => {
      const m = monthOf(at) + n;
      return Math.min(firstOf(m) + at - firstOf(monthOf(at)), firstOf(m + 1) - 1);
    };
    const to = {
      ArrowLeft: at - flip,
      ArrowRight: at + flip,
      ArrowUp: at - 7,
      ArrowDown: at + 7,
      Home: at - column,
      End: at + 6 - column,
      PageUp: addMonths(-1),
      PageDown: addMonths(1),
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const day = Math.max(first, Math.min(last, to)),
      month = monthOf(day),
      side = wide() ? 1 : 0;
    refocus = true;
    at = day;
    point = day;
    warning = "";
    if (month < view) view = month;
    else if (month > view + side) view = month - side;
  }

  const nights = $derived(start !== null && until !== null ? until - start : 0);
  const hint = $derived(
    [
      start === null ? "" : until === null ? `${t.start}: ${short(start)}` : `${short(start)} – ${short(until)}`,
      nights && price ? t.average(coins.format(Math.round(total / nights))) : "",
      flex ? t.flex(flex) : "",
      nights || minNights < 2 ? "" : t.minimum(minNights),
    ]
      .filter(Boolean)
      .join(" · "),
  );
</script>

{#snippet cell(day: number)}{const from = $derived(day === start)}{const to = $derived(day === until)}{const inside = $derived(
    start !== null && until !== null && day >= start && day <= until && until > start,
  )}{const near = $derived(
    flex > 0 && !inside && !from && day >= first && [start, end].some((d) => d !== null && Math.abs(day - d) <= flex),
  )}{const leaves = $derived(canEnd(day))}{const off = $derived(!leaves && !canStart(day))}{const cost = $derived(
    price && !off ? coins.format(price(toIso(day))) : "",
  )}{const notes = $derived(
    [name(day), cost, from || day === end ? "" : why(day), from ? t.start : "", day === end ? t.end : ""].filter(Boolean).join(", "),
  )}<td
    aria-selected={from || (end !== null && inside)}
    data-in={(inside && !preview) || undefined}
    data-preview={(inside && preview) || undefined}
    data-from={from || undefined}
    data-to={to || undefined}
  >
    <button
      type="button"
      class="uv-stay-day"
      tabindex={day === at ? 0 : -1}
      aria-label={notes}
      aria-disabled={off}
      aria-current={day === toDay(today) ? "date" : undefined}
      data-end={from || day === end ? "end" : to ? "preview" : undefined}
      data-booked={(booked(day) && !leaves) || undefined}
      data-flex={near || undefined}
      onclick={() => pick(day)}
      onkeydown={onKeyDown}
      onpointerenter={() => (point = day)}
    >
      {number(day)}{#if price}<small>{cost || " "}</small>{/if}
    </button>
  </td>{/snippet}

{#snippet month(m: number)}{const from = $derived(firstOf(m))}{const lead = $derived((from + 4 - weekStart + 7) % 7)}{const count = $derived(
    firstOf(m + 1) - from,
  )}
  <table role="grid">
    <caption aria-live="polite">{title(from)}</caption><thead>
      <tr>
        {#each Array.from({ length: 7 }, (_, i) => 3 + weekStart + i) as d (d)}<th scope="col" aria-label={weekday(d)}>{weekdayShort(d)}</th>{/each}
      </tr>
    </thead><tbody>
      {#each [0, 1, 2, 3, 4, 5] as w (w)}<tr>
          {#each Array.from({ length: 7 }, (_, i) => w * 7 + i - lead) as d (d)}{#if d < 0 || d >= count}<td></td>{:else}{@render cell(
                from + d,
              )}{/if}{/each}
        </tr>{/each}
    </tbody>
  </table>{/snippet}

<div class="uv-stay">
  <div class="uv-stay-cal">
    {#if flexible || minNights > 1}<div class="uv-stay-top">
        {#if flexible}<div role="group" aria-label={t.flexible}>
            {#each [0, ...flexible] as n (n)}<button type="button" aria-pressed={n === flex} onclick={() => onChange({ ...value, flex: n })}>
                {n ? t.flex(n) : t.exact}
              </button>{/each}
          </div>{/if}<small>
          <s aria-hidden="true">{number(13)}</s>
          {t.booked}{#if minNights > 1}{` · ${t.minimum(minNights)}`}{/if}
        </small>
      </div>{/if}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="uv-stay-months" bind:this={months} onpointerleave={() => (point = null)}>
      <button type="button" class="uv-stay-turn" aria-label={t.previous} disabled={view <= monthOf(first)} onclick={() => turn(-1)}>
        <svg viewBox="0 0 24 24"><path d="m14.500 6-6 6 6 6" /></svg>
      </button><button type="button" class="uv-stay-turn" aria-label={t.next} disabled={view >= monthOf(last)} onclick={() => turn(1)}>
        <svg viewBox="0 0 24 24"><path d="m9.500 6 6 6-6 6" /></svg>
      </button>{@render month(view)}{@render month(view + 1)}
    </div>
    <div class="uv-stay-foot">
      <p aria-live="polite" data-preview={preview !== null || undefined} data-warn={warning ? "" : undefined}>
        <b>{start === null ? t.pickStart : !nights ? t.pickEnd : `${t.nights(nights)}${price ? ` · ${coins.format(total)}` : ""}`}</b><small>
          {warning || (picking && point !== null && why(point)) || hint}
        </small>
      </p>
      <button
        type="button"
        disabled={start === null}
        onclick={() => {
          warning = "";
          refocus = true;
          onChange({ ...value, start: null, end: null });
        }}
      >
        {t.clear}
      </button>{#if onDone}<button type="button" onclick={onDone}>{t.done}</button>{/if}
    </div>
  </div>
</div>
