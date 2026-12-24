<script lang="ts">
  import { hold } from "./hold";
  import "./permissions-matrix.css";

  /* one checkbox: a single cell, or the summary of many */
  let {
    k,
    label,
    keys,
    on,
    locked,
    first,
    onReach,
    onFlip,
  }: {
    k: string;
    label: string;
    keys: string[];
    on: Set<string>;
    locked?: boolean;
    first: boolean;
    onReach: (k: string) => void;
    onFlip: (el: HTMLElement) => void;
  } = $props();

  const n = $derived(keys.filter((c) => on.has(c)).length);
</script>

<input
  type="checkbox"
  class="uv-pmat-box"
  {@attach hold(() => n === keys.length)}
  data-k={k}
  aria-label={label}
  aria-disabled={locked || undefined}
  tabindex={first ? 0 : -1}
  checked={n === keys.length}
  {@attach (el) => {
    if (el) el.indeterminate = n > 0 && n < keys.length;
  }}
  onfocusin={() => onReach(k)}
  onchange={(e) => onFlip(e.currentTarget)}
/>
