<script lang="ts">
  import { type PagerProps } from "./pager-set";
  import Arrow from "./Arrow.svelte";
  import "./pager-set.css";

  let { page, pages, onChange }: PagerProps = $props();

  const go = (input: HTMLInputElement) => {
    const n = Math.round(Number(input.value));
    if (n) onChange(Math.max(1, Math.min(pages, n)));
    else input.value = String(page);
  };
</script>

<div class="uv-pager uv-pager-jump">
  <Arrow {page} {pages} {onChange} by={-1} /><span>
    Page {#key page}<input
        defaultValue={String(page)}
        inputmode="numeric"
        aria-label="Go to page"
        onfocusin={(e) => e.currentTarget.select()}
        onfocusout={(e) => go(e.currentTarget)}
        onkeydown={(e) => e.key === "Enter" && go(e.currentTarget)}
      />{/key} of {pages}
  </span><Arrow {page} {pages} {onChange} by={1} />
</div>
