<script lang="ts">
  import { untrack } from "svelte";
  import "./pricing-toggle.css";

  /** Shows `value`, and counts to it whenever it changes. */
  let { value, format = String, ms = 600 }: { value: number; format?: (value: number) => string; ms?: number } = $props();

  let out = $state<HTMLSpanElement>();
  let from = untrack(() => value);
  $effect(() => {
    void ms; /* before paint, or the new value would flash first */
    const start = from;
    if (start === value) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from = value;
      return;
    }
    const t0 = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      from = k < 1 ? start + (value - start) * (1 - (1 - k) ** 3) : value;
      out!.textContent = format(from);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    step(t0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  });
</script>

{#key value}<span bind:this={out}>{format(value)}</span>{/key}
