<script lang="ts">
  /**
   * Pricing toggle. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <Pricing plans={[{ name: "Pro", monthly: 29, yearly: 23.2, features: ["Unlimited projects"] }]} />
   *
   * A sliding control, and prices that count to their new value instead of jumping. `yearly` is the
   * price per month when paid by the year. <CountTo> works on its own for any number.
   */
  import RichText from "./RichText.svelte";
  import type { Plan } from "./types";
  import CountTo from "./CountTo.svelte";
  import "./pricing-toggle.css";

  let {
    plans,
    currency = "USD",
    locale = "en-US",
    saving,
    words = {},
  }: {
    plans: Plan[];
    currency?: string;
    locale?: string;
    /** beside the yearly choice, such as "−20%" */ saving?: string;
    words?: { monthly?: string; yearly?: string; per?: string; billed?: string; period?: string };
  } = $props();

  let yearly = $state(false);
  const name = $props.id();
  const w = $derived({ monthly: "Monthly", yearly: "Yearly", per: "/ month", billed: "billed yearly", period: "Billing period", ...words });
  /* whole prices stay whole; while counting towards 23.20 the cents show */
  const money = (cents: boolean) => (v: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(
      v,
    );
</script>

<div class="uv-price">
  <div class="uv-price-seg" role="radiogroup" aria-label={w.period}>
    <label><input type="radio" {name} checked={!yearly} onchange={() => (yearly = false)} />{w.monthly}</label><label>
      <input type="radio" {name} checked={yearly} onchange={() => (yearly = true)} />{w.yearly}{#if saving}<small>{saving}</small>{/if}
    </label>
  </div>
  <div class="uv-price-plans">
    {#each plans as p (p.name)}{const price = $derived(yearly ? p.yearly : p.monthly)}{const year = $derived(p.yearly * 12)}
      <section class="uv-price-plan" aria-label={p.name} data-badge={p.badge}>
        <div>
          {p.name}{#if p.badge}<small>{p.badge}</small>{/if}
        </div>
        <div class="uv-price-num"><b><CountTo value={price} format={money(price % 1 !== 0)} /></b>{w.per}</div>
        <p class="uv-price-note">
          {#if yearly}{`${money(year % 1 !== 0)(year)} ${w.billed}`}{/if}
        </p>
        <ul>
          {#each p.features as f (f)}<li>{f}</li>{/each}
        </ul>
        {#if p.action}<div class="uv-price-act"><RichText of={p.action} /></div>{/if}
      </section>{/each}
  </div>
</div>
