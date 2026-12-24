<script lang="ts" generics="T extends string">
  import { type One } from "./choice-controls";
  import "./choice-controls.css";

  let { label, options, value, onChange }: One<T> & { options: readonly T[] } = $props();

  const name = $props.id();
</script>

<fieldset class="uv-choice">
  <legend>{label}</legend>
  <div class="uv-seg" style:--n={options.length} style:--i={options.indexOf(value)}>
    {#each options as o (o)}<label><input type="radio" {name} checked={o === value} onchange={() => onChange(o)} />{o}</label>{/each}
  </div>
</fieldset>
