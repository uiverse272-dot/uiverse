<script lang="ts">
  import "./data-table.css";

  /** A checkbox that can be half ticked, and reports whether Shift was held. */
  let { on, some, label, onChange }: { on: boolean; some?: boolean; label: string; onChange: (shift: boolean) => void } = $props();

  let box = $state<HTMLInputElement>();
  $effect(() => {
    box!.indeterminate = Boolean(some);
  });
</script>

<label>
  <input bind:this={box} type="checkbox" aria-label={label} checked={on} onchange={(e) => onChange((e as Event as MouseEvent).shiftKey)} />
</label>
