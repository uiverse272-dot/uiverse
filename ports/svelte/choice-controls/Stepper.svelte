<script lang="ts">
  import "./choice-controls.css";

  let {
    value,
    onChange,
    min = 0,
    max = Infinity,
    label,
  }: { value: number; onChange: (value: number) => void; min?: number; max?: number; label: string } = $props();
</script>

<div class="uv-choice uv-step" role="group" aria-label={label}>
  <button type="button" aria-label="One fewer" disabled={value <= min} onclick={() => onChange(value - 1)}>−</button><output>{value}</output><button
    type="button"
    aria-label="One more"
    disabled={value >= max}
    onclick={() => onChange(value + 1)}
  >
    +
  </button>
</div>
