<script lang="ts">
  import "./kpi-tiles.css";

  /** Digits on wheels. Counted from the right, so 999 → 1,000 grows a digit instead of reshuffling. */
  let { value, prefix = "", unit = "" }: { value: number; prefix?: string; unit?: string } = $props();

  const text = $derived(value.toLocaleString("en"));
</script>

<span class="uv-kpi-num">
  <span class="uv-kpi-sr">{prefix}{text}{unit}</span>{#if prefix}<span aria-hidden="true">
      {prefix}
    </span>{/if}{#each [...text] as c, i (text.length - i)}{const key = $derived(text.length - i)}{#if /\d/.test(c)}<span
        class="uv-kpi-dig"
        aria-hidden="true"
      >
        <i style:transform={`translateY(${-c * 10}%)`}>
          {#each [..."0123456789"] as d (d)}<b>{d}</b>{/each}
        </i>
      </span>{:else}<span aria-hidden="true">{c}</span>{/if}{/each}{#if unit}<small aria-hidden="true">{unit}</small>{/if}
</span>
