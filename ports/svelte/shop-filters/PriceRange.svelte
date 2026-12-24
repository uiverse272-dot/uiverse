<script lang="ts" generics="T">
  import { BARS, passes, type Price, type RailProps, spread } from "./shop-filters";
  import { hold } from "./hold";
  import Amount from "./Amount.svelte";
  import Icon from "./Icon.svelte";
  import "./shop-filters.css";

  let { items, rules, value, onChange, text, price }: RailProps<T> & { price: Price<T> } = $props();

  const { min, max, step = 5, unit } = $derived(price);
  const [low, high] = $derived(value.price ?? [min, max]);
  let strip = $state<HTMLDivElement>();
  let held = null as 0 | 1 | null;
  const bars = $derived(spread(items.filter((i) => passes(i, value, rules, "price")).map(price.of), min, max));
  const peak = $derived(Math.max(1, ...spread(items.map(price.of), min, max)));
  const share = (n: number) => ((n - min) / (max - min)) * 100;

  function set(a: number, b: number) {
    if (a !== low || b !== high) onChange({ ...value, price: a <= min && b >= max ? undefined : [a, b] });
  }
  /** Moves one handle, and stops it a step short of the other. */
  function move(end: 0 | 1, n: number) {
    const to = Math.max(min, Math.min(max, min + Math.round((n - min) / step) * step));
    if (end) set(low, Math.max(to, low + step));
    else set(Math.min(to, high - step), high);
  }
  function follow(e: PointerEvent) {
    if (e.type === "pointermove" && held === null) return;
    const box = (e.currentTarget as HTMLDivElement).getBoundingClientRect(),
      rtl = getComputedStyle(e.currentTarget as HTMLDivElement).direction === "rtl";
    const n = min + ((rtl ? box.right - e.clientX : e.clientX - box.left) / box.width) * (max - min);
    if (e.type === "pointerdown") {
      if (e.button) return;
      e.preventDefault();
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      held = Math.abs(n - low) < Math.abs(n - high) || (low === high && n < low) ? 0 : 1;
      strip!.querySelectorAll("input")[held].focus({ preventScroll: true });
    }
    move(held!, n);
  }
  const drop = () => {
    held = null;
  };
</script>

<details class="uv-shop-group" open>
  <summary>
    <Icon d="m6 9 6 6 6-6" />{text.price}<span>
      {#if value.price}<bdi>{`${unit}${low}–${unit}${high}`}</bdi>{/if}
    </span>
  </summary>
  <div role="group" aria-label={text.price}>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="uv-shop-range" bind:this={strip} onpointerdown={follow} onpointermove={follow} onpointerup={drop} onpointercancel={drop}>
      <div class="uv-shop-bars" aria-hidden="true">
        {#each bars as n, i}{const mid = $derived(min + ((i + 0.5) / BARS) * (max - min))}<i
            data-in={(mid >= low && mid <= high) || undefined}
            style:--h={n ? 0.05 + (0.95 * n) / peak : 0}
          ></i>{/each}
      </div>
      <div class="uv-shop-track" style:--l={`${share(low)}%`} style:--r={`${100 - share(high)}%`}>
        <input
          type="range"
          {min}
          {max}
          {step}
          {@attach hold(() => low)}
          value={low}
          aria-label={text.lowest}
          aria-valuetext={unit + low}
          oninput={(e) => move(0, Number(e.currentTarget.value))}
        /><input
          type="range"
          {min}
          {max}
          {step}
          {@attach hold(() => high)}
          value={high}
          aria-label={text.highest}
          aria-valuetext={unit + high}
          oninput={(e) => move(1, Number(e.currentTarget.value))}
        />
      </div>
    </div>
    <div class="uv-shop-money">
      <Amount label={text.from} {unit} value={low} onCommit={(n) => (n > high ? set(high, Math.min(max, n)) : move(0, n))} /><Amount
        label={text.to}
        {unit}
        value={high}
        onCommit={(n) => (n < low ? set(Math.max(min, n), low) : move(1, n))}
      />
    </div>
  </div>
</details>
