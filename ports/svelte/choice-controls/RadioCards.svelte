<script lang="ts" generics="T extends string">
  import { type One } from "./choice-controls";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./choice-controls.css";

  let { label, options, value, onChange }: One<T> & { options: readonly { value: T; hint?: Rich; art?: Rich }[] } = $props();

  const name = $props.id();
</script>

<fieldset class="uv-choice">
  <legend>{label}</legend>
  <div class="uv-cards">
    {#each options as o (o.value)}<label>
        <input type="radio" {name} checked={o.value === value} onchange={() => onChange(o.value)} /><RichText of={o.art} /><b>{o.value}</b><small>
          <RichText of={o.hint} />
        </small>
      </label>{/each}
  </div>
</fieldset>
