<script lang="ts">
  /**
   * Price by the seat. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <SeatPricing title="Pay for the chairs you fill" tiers={[{ upTo: 5, price: 0 }, { upTo: 25, price: 9 }]} />
   *
   * Drag the slider and the chairs fill. Each tier is charged at its own rate, like income tax, so
   * the bill never jumps when you add one more person. The working is shown under it.
   * The prices in the example are samples: put yours in.
   */
  import { untrack } from "svelte";
  import { bill, type Tier } from "./pricing-seats";
  import "./pricing-seats.css";

  let {
    title,
    tiers,
    action,
    start = 1,
  }: {
    title: string;
    /** in order; the last one sets the most you can pick */ tiers: Tier[];
    action: { label: string; href: string };
    start?: number;
  } = $props();

  const id = $props.id();
  let seats = $state(untrack(() => start));
  const max = $derived(tiers.at(-1)!.upTo);
  const lines = $derived(bill(seats, tiers));
  const total = $derived(lines.reduce((n, l) => n + l.cost, 0));
</script>

<section class="uv-pset">
  <div class="uv-pset-in">
    <h2>{title}</h2>
    <div>
      <label for={id}>People on your team<output for={id}>{seats}</output></label><input
        {id}
        type="range"
        min={1}
        {max}
        value={seats}
        aria-valuetext={`${seats} ${seats === 1 ? "person" : "people"}, $${total} a month`}
        style:--_p={`${((seats - 1) / (max - 1)) * 100}%`}
        oninput={(e) => (seats = +e.currentTarget.value)}
      />
      <div class="uv-pset-hall" aria-hidden="true">
        {#each { length: max } as _, i}<svg viewBox="0 0 20 24" data-on={i < seats ? "" : undefined}>
            <path d="M4 0h12v11H4zM2 13h16v4H2zM3 17h3v7H3zM14 17h3v7h-3z" />
          </svg>{/each}
      </div>
    </div>
    <div class="uv-pset-bill">
      <b>${total}</b>
      <p>a month, for {seats === 1 ? "just you" : `${seats} people`}</p>
      <ul>
        {#each lines as l (l.from)}<li data-none={l.count ? undefined : ""}>
            <span>{l.from > 1 ? `Seats ${l.from} to ${l.upTo}` : `First ${l.upTo}`}, {l.price ? `$${l.price} each` : "free"}</span><span>
              ${l.cost}
            </span>
          </li>{/each}
      </ul>
      <a href={action.href}>{action.label}</a>
    </div>
  </div>
</section>
