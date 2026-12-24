<script lang="ts">
  import Button from "./Button.svelte";
  import "./button-kit.css";

  /** One choice out of a few, as joined buttons. */
  let { options, value, onChange, label }: { options: string[]; value: string; onChange: (value: string) => void; label: string } = $props();
</script>

<div class="uv-btn-group" role="group" aria-label={label}>
  {#each options as o (o)}<Button variant="ghost" aria-pressed={o === value} onclick={() => onChange(o)}>{o}</Button>{/each}
</div>
