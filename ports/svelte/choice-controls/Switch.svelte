<script lang="ts">
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { Toggle } from "./types";
  import "./choice-controls.css";

  let { checked, onChange, children, hint, ...props }: Toggle & { hint?: Rich } = $props();
</script>

<label class="uv-choice uv-switch">
  <span>
    {@render children?.()}{#if hint}<small><RichText of={hint} /></small>{/if}
  </span><input type="checkbox" role="switch" {checked} onchange={(e) => onChange(e.currentTarget.checked)} {...props} />
</label>
