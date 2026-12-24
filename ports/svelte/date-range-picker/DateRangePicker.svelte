<script lang="ts">
  /**
   * Date range picker. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <DateRangePicker label="Your stay" name="stay" today="2026-11-03" minNights={2} unavailable={["2026-11-05"]} price={(day) => prices[day]} />
   *
   * Every date is a plain "YYYY-MM-DD" string, so no time zone can move it by a day. Pass `today` from
   * your server: the same markup then comes out on both sides. `unavailable` lists booked nights; a stay
   * may still end on the morning of one. `name="stay"` submits `stay-start` and `stay-end`.
   * `RangeCalendar` is the panel by itself, to show in the page.
   */
  import { untrack } from "svelte";
  import { type CalendarProps, type DateRange, formatter, nothing, shortDate, show, toDay, words } from "./date-range-picker";
  import { hold } from "./hold";
  import RangeCalendar from "./RangeCalendar.svelte";
  import "./date-range-picker.css";

  let {
    label,
    value,
    defaultValue = nothing,
    onChange,
    name,
    required,
    error,
    today,
    min,
    max,
    unavailable,
    minNights,
    price,
    currency,
    locale,
    weekStart,
    flexible,
    text,
  }: CalendarProps & {
    label: string;
    /** with `onChange`, keeps the dates in your own state; the end is null until it is picked */
    value?: DateRange;
    defaultValue?: DateRange;
    onChange?: (value: DateRange) => void;
    /** submits `name-start` and `name-end`, and `name-flex` with `flexible` */
    name?: string;
    required?: boolean;
    /** an error of your own */
    error?: string;
  } = $props();

  const id = $props.id();
  const t = $derived({ ...words, ...text });
  let root = $state<HTMLDivElement>();
  let initial = $state.raw(untrack(() => defaultValue));
  let own = $state.raw(untrack(() => defaultValue));
  let open = $state<"start" | "end" | null>(null);
  let missing = $state(false);
  const range = $derived(value ?? own);
  const whole = $derived(Boolean(range.start && range.end));
  const problem = $derived(error ?? (missing && !whole ? t.required : ""));
  const short = $derived(formatter(locale ?? "en", shortDate));
  const button = (side: string | null) => root?.querySelector<HTMLElement>(`[data-side="${side}"]`);
  const shut = () => {
    const wasOpen = open;
    open = null;
    button(wasOpen)?.focus();
  };

  $effect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root?.contains(e.target as Node)) open = null;
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  });
  $effect(() => {
    void initial;
    const form = root?.closest("form");
    const reset = () => {
      own = initial;
      missing = false;
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  });
</script>

<div class="uv-stay" bind:this={root}>
  <div
    class="uv-stay-ends"
    role="group"
    aria-label={label}
    aria-describedby={`${id}-error`}
    data-open={open ?? undefined}
    data-bad={problem ? "" : undefined}
  >
    {#each ["start", "end"] as const as side (side)}{const day = $derived(range[side])}<button
        type="button"
        data-side={side}
        aria-haspopup="dialog"
        aria-expanded={open === side}
        onclick={() => (open = open === side ? null : side)}
      >
        <small>{t[side]}</small>{#if day}{short(toDay(day))}{#if range.flex}<i>{" "}±{range.flex}</i>{/if}{:else}<span data-empty="">
            {t.add}
          </span>{/if}
      </button>{/each}
  </div>
  {#if open}<!-- svelte-ignore a11y_interactive_supports_focus --><div
      class="uv-stay-pop"
      popover="manual"
      {@attach show}
      role="dialog"
      aria-label={label}
      onkeydown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          shut();
        }
      }}
    >
      {#key open}<RangeCalendar
          {today}
          {min}
          {max}
          {unavailable}
          {minNights}
          {price}
          {currency}
          {locale}
          {weekStart}
          {flexible}
          {text}
          focusOn={open}
          value={range}
          onChange={(v) => {
            own = v;
            onChange?.(v);
          }}
          onDone={shut}
        />{/key}
    </div>{/if}
  <p class="uv-stay-error" id={`${id}-error`} role="alert" hidden={!problem}>{problem}</p>
  {#if name && range.start && range.end}<input type="hidden" name={`${name}-start`} value={range.start} /><input
      type="hidden"
      name={`${name}-end`}
      value={range.end}
    />{#if flexible}<input type="hidden" name={`${name}-flex`} value={range.flex ?? 0} />{/if}{/if}{#if required}<input
      class="uv-stay-sr"
      required
      tabindex={-1}
      aria-hidden="true"
      aria-label={label}
      {@attach hold(() => (whole ? "ok" : ""))}
      value={whole ? "ok" : ""}
      oninvalid={(e) => {
        e.preventDefault();
        missing = true;
        if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget)
          button(range.start ? "end" : "start")?.focus();
      }}
    />{/if}
</div>
