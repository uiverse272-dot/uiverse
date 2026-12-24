<script lang="ts" generics="T extends { id: string | number }">
  /**
   * Shop filters. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   let filters = $state(NO_FILTERS);
   *   <ShopFilters items={products} facets={[{ key: "size", label: "Size", look: "tiles", of: (p) => p.sizes }]}
   *     value={filters} onChange={(v) => (filters = v)} renderItem={product} />      product is a snippet: {#snippet product(p)}…{/snippet}
   *
   * `value` is plain data, so it can live in the URL. Choices inside one facet widen the results and
   * facets narrow each other; every count says what you would get by picking it, and a choice that
   * leads nowhere switches itself off. In a narrow container the rail becomes a sheet behind a button.
   */
  import { type Facet, type Filters, NO_FILTERS, passes, pick, type Price, say, type Sort, type Text, TEXT } from "./shop-filters";
  import type { Rich } from "./rich";
  import Grid from "./Grid.svelte";
  import Icon from "./Icon.svelte";
  import Rail from "./Rail.svelte";
  import Sheet from "./Sheet.svelte";
  import "./shop-filters.css";

  let {
    items,
    facets,
    price,
    value,
    onChange,
    renderItem,
    sorts,
    title,
    text,
  }: {
    items: T[];
    facets: Facet<T>[];
    price?: Price<T>;
    value: Filters;
    onChange: (value: Filters) => void;
    /** also gets the filters, so a card can show the colour that was asked for */
    renderItem: (item: T, value: Filters) => Rich;
    /** the first is the order you start with; without `compare` it is the order of `items` */
    sorts?: Sort<T>[];
    title: string;
    /** any of the words, to translate or reword */
    text?: Partial<Text>;
  } = $props();

  const t = $derived({ ...TEXT, ...text });
  const rules = $derived({ facets, price });
  let sort = $state(0);
  let sheet = $state(false);
  let main = $state<HTMLDivElement>();
  let chips = $state<HTMLDivElement>();
  let refocus = null as number | null;

  const found = $derived(items.filter((item) => passes(item, value, rules)));
  const compare = $derived(sorts?.[sort]?.compare);
  const list = $derived(compare ? [...found].sort(compare) : found);
  const chosen = $derived([
    ...facets.flatMap((f) =>
      (value.picked[f.key] ?? []).map((v) => ({
        key: `${f.key} ${v}`,
        label: f.look === "switch" ? f.label : v,
        colour: f.colour?.(v),
        without: pick(value, f.key, v),
      })),
    ),
    ...(price && value.price
      ? [{ key: "price", label: value.price.map((n) => price.unit + n).join("–"), colour: undefined, without: { ...value, price: undefined } }]
      : []),
  ]);
  /* nothing left: find the one choice that is in the way the most */
  const blocker = $derived(
    list.length
      ? undefined
      : chosen.map((c) => ({ ...c, n: items.filter((item) => passes(item, c.without, rules)).length })).sort((a, b) => b.n - a.n)[0],
  );

  /* a chip that was pressed is gone: go on to the next one, or to the results */
  $effect(() => {
    void [items, facets, price, value, sorts, title, text, sort, sheet]; /* after any change */
    if (refocus === null) return;
    const left = chips!.querySelectorAll<HTMLElement>("[data-chip]");
    (left[Math.min(refocus, left.length - 1)] ?? main!).focus({ preventScroll: true });
    refocus = null;
  });
  const change = (next: Filters, focusAt: number) => {
    refocus = focusAt;
    onChange(next);
  };
</script>

<section class="uv-shop" aria-label={title}>
  <div class="uv-shop-in">
    <Rail {items} {rules} {value} {onChange} text={t} />
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="uv-shop-main" bind:this={main} tabindex={-1}>
      <div class="uv-shop-head">
        <h2>{title}</h2>
        <p role="status">{say(t.count, { n: list.length, all: items.length })}</p>
      </div>
      <div class="uv-shop-tools">
        <button type="button" class="uv-shop-open" aria-haspopup="dialog" onclick={() => (sheet = true)}>
          {t.filters}{#if chosen.length}{` (${chosen.length})`}{/if}
        </button>
        <div class="uv-shop-chips" bind:this={chips}>
          {#each chosen as c, i (c.key)}<button
              type="button"
              data-chip="true"
              class="uv-shop-chip"
              aria-label={say(t.remove, { label: c.label })}
              onclick={() => change(c.without, i)}
            >
              {#if c.colour}<i style:--c={c.colour}></i>{/if}<bdi>{c.label}</bdi><Icon d="M6 6l12 12M18 6 6 18" />
            </button>{/each}{#if chosen.length}<button type="button" class="uv-shop-clear" onclick={() => change(NO_FILTERS, 0)}>
              {t.clear}
            </button>{/if}
        </div>
        {#if sorts}<label class="uv-shop-sort">
            {t.sort}<select value={sort} onchange={(e) => (sort = Number(e.currentTarget.value))}>
              {#each sorts as s, i (s.label)}<option value={i}>{s.label}</option>{/each}
            </select>
          </label>{/if}
      </div>
      <Grid {list} render={(item) => renderItem(item, value)} />{#if !list.length}<div class="uv-shop-none">
          <b>{t.none}</b>{#if blocker}<p>{say(t.why, { label: blocker.label, n: blocker.n })}</p>
            <button type="button" class="uv-shop-go" onclick={() => change(blocker.without, 0)}>
              {say(t.remove, { label: blocker.label })}
            </button>{/if}
        </div>{/if}
    </div>
  </div>
  {#if sheet}<Sheet text={t} count={list.length} onClear={chosen.length ? () => onChange(NO_FILTERS) : undefined} onClose={() => (sheet = false)}>
      <Rail {items} {rules} {value} {onChange} text={t} />
    </Sheet>{/if}
</section>
