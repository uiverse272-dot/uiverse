<script lang="ts" generics="T">
  import { pick, type RailProps, say, tally, valuesOf } from "./shop-filters";
  import { toCss } from "./style";
  import Icon from "./Icon.svelte";
  import PriceRange from "./PriceRange.svelte";
  import "./shop-filters.css";

  let { items, rules, value, onChange, text }: RailProps<T> = $props();
</script>

<div class="uv-shop-rail" role="group" aria-label={text.filters}>
  {#if rules.price}<PriceRange {items} {rules} {value} {onChange} {text} price={rules.price} />{/if}{#each rules.facets as f}{const picked = $derived(
      value.picked[f.key] ?? [],
    )}{const counts = $derived(tally(items, value, rules, f))}{const choice = (v: string) => ({
      n: counts.get(v) ?? 0,
      on: picked.includes(v),
      off: !counts.get(v) && !picked.includes(v),
      toggle: () => onChange(pick(value, f.key, v)),
    })}{const c = $derived(choice("true"))}{const values = $derived(
      f.values ?? [...new Set(items.flatMap((item) => valuesOf(f, item)))],
    )}{#if f.look === "switch"}<label class="uv-shop-group uv-shop-row uv-shop-switch">
        <span>{f.label}</span><em>{c.n}</em><input type="checkbox" role="switch" checked={c.on} disabled={c.off} onchange={c.toggle} />
      </label>{:else}<details class="uv-shop-group" open>
        <summary>
          <Icon d="m6 9 6 6 6-6" />{f.label}<span>{picked.length > 2 ? say(text.chosen, { n: picked.length }) : picked.join(", ")}</span>
        </summary>
        <div role="group" aria-label={f.label}>
          {#if f.look === "tiles" || f.look === "swatches"}<div class="uv-shop-tiles" data-swatches={f.look === "swatches" || undefined}>
              {#each values as v (v)}{const c = $derived(choice(v))}<button
                  type="button"
                  aria-pressed={c.on}
                  disabled={c.off}
                  title={f.colour ? v : undefined}
                  aria-label={`${v}, ${say(text.found, { n: c.n })}`}
                  style={toCss(f.colour ? ({ "--c": f.colour(v) } as Record<string, string | number>) : undefined)}
                  onclick={c.toggle}
                >
                  {#if !f.colour}{v}{/if}
                </button>{/each}
            </div>{:else}{#each values as v (v)}{const c = $derived(choice(v))}<label class="uv-shop-row">
                <input type="checkbox" checked={c.on} disabled={c.off} onchange={c.toggle} /><span>{v}</span><em>{c.n}</em>
              </label>{/each}{/if}
        </div>
      </details>{/if}{/each}
</div>
