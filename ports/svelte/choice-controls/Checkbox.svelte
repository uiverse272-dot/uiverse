<script lang="ts">
  /**
   * Choice controls. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Checkbox checked={ok} onChange={(v) => (ok = v)}>I agree</Checkbox>
   *   <Segmented label="Size" options={["S", "M", "L"]} value={size} onChange={(v) => (size = v)} />
   *
   * Native inputs sit underneath, so keyboards, forms and screen readers just work.
   * Set --uv-accent on any parent to recolour them.
   */
  import type { Toggle } from "./types";
  import "./choice-controls.css";

  let { checked, onChange, children, indeterminate = false, ...props }: Toggle & { indeterminate?: boolean } = $props();

  let input = $state<HTMLInputElement>();
  /* "half ticked" has no attribute: it can only be set on the element */
  $effect(() => {
    if (input) input.indeterminate = indeterminate;
  });
</script>

<label class="uv-choice uv-tick">
  <input bind:this={input} type="checkbox" {checked} onchange={(e) => onChange(e.currentTarget.checked)} {...props} /><span>
    {@render children?.()}
  </span>
</label>
