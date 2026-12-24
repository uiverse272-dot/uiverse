<script lang="ts">
  import Checkbox from "./Checkbox.svelte";
  import "./choice-controls.css";

  /** A parent checkbox over a list: ticked, empty or half way, from what is picked below it. */
  let { label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (value: string[]) => void } = $props();

  const all = $derived(value.length === options.length);
</script>

<div class="uv-choice" role="group" aria-label={label}>
  <Checkbox checked={all} indeterminate={!all && value.length > 0} onChange={() => onChange(all ? [] : options)}>
    <b>{label}</b> ({value.length} of {options.length})
  </Checkbox>
  <div class="uv-kids">
    {#each options as o (o)}<Checkbox
        checked={value.includes(o)}
        onChange={(on) => onChange(options.filter((x) => (x === o ? on : value.includes(x))))}
      >
        {o}
      </Checkbox>{/each}
  </div>
</div>
