<script lang="ts">
  /**
   * Number tiles. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <KpiTile label="Takings" value={1586} prefix="£" change={18} versus="on a usual Wednesday">
   *     <TrendPic values={[7, 14, 19, 15, 22]} />
   *   </KpiTile>
   *
   * The digits roll when `value` changes. Pass `why` and the tile opens to explain itself. Use
   * `lowerIsBetter` where a rise is bad news.
   */
  import { type Snippet } from "svelte";
  import RollingNumber from "./RollingNumber.svelte";
  import "./kpi-tiles.css";

  let {
    label,
    value,
    prefix,
    unit,
    change,
    versus,
    lowerIsBetter = false,
    why,
    children,
  }: {
    label: string;
    value: number;
    prefix?: string;
    unit?: string;
    /** percent, up or down */
    change?: number;
    /** what the change is measured against, or a note when there is no change to show */
    versus?: string;
    lowerIsBetter?: boolean;
    /** the back of the tile: a sentence, and a few rows behind the number */
    why?: { text: string; rows?: [string, string][] };
    /** the picture */
    children?: Snippet;
  } = $props();

  let open = $state(false);
</script>

{#snippet inside()}<span class="uv-kpi-label">{label}</span><RollingNumber {value} {prefix} {unit} /><span class="uv-kpi-diff">
    {#if change !== undefined}<b data-bad={change > 0 === lowerIsBetter || undefined}>
        <span aria-hidden="true">{change > 0 ? "▲" : "▼"}</span> <span class="uv-kpi-sr">{change > 0 ? "up" : "down"}</span>{Math.abs(change)}%
      </b>{/if}
    {versus}
  </span><span class="uv-kpi-pic" aria-hidden="true">{@render children?.()}</span>{#if why}<span class="uv-kpi-why">
      <strong>{why.text}</strong>{#each why.rows as [a, b] (a)}<span>{a}<b>{b}</b></span>{/each}
    </span>{/if}{/snippet}

{#if !why}<div class="uv-kpi">{@render inside()}</div>{:else}<button
    type="button"
    class="uv-kpi"
    aria-expanded={open}
    onclick={() => (open = !open)}
    onfocusout={() => (open = false)}
    onkeydown={(e) => e.key === "Escape" && (open = false)}
  >
    {@render inside()}
  </button>{/if}
