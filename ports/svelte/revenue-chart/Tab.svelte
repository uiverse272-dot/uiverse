<script lang="ts">
  import { untrack } from "svelte";
  import { add, change, plain, type TabProps } from "./revenue-chart";
  import Chip from "./Chip.svelte";
  import "./revenue-chart.css";

  let { metric: m, id, on, panel, say, pick }: TabProps = $props();

  const total = $derived(m.total ?? add(m.values));
  const diff = $derived(change(total, m.totalBefore ?? (m.before && add(m.before))));
  /* runs from the number on screen to the new one; the first one is there at once, on the server too */
  let shown = $state(untrack(() => total));
  let last = untrack(() => total);
  $effect(() => {
    const from = last,
      still = matchMedia("(prefers-reduced-motion: reduce)").matches,
      t0 = performance.now();
    if (from === total) return;
    let frame = requestAnimationFrame(function step(now) {
      const k = still ? 1 : Math.min(1, Math.max(0, now - t0) / 600),
        v = from + (total - from) * (1 - (1 - k) ** 3);
      last = k === 1 ? total : Number.isInteger(total) ? Math.round(v) : v;
      shown = last;
      if (k < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  });
  const format = $derived(m.format ?? plain);
</script>

<button
  type="button"
  role="tab"
  {id}
  aria-selected={on}
  aria-controls={panel}
  tabindex={on ? 0 : -1}
  aria-label={[`${m.name} ${format(total)}`, say(diff)].filter(Boolean).join(", ")}
  onclick={pick}
>
  <b>{format(shown)}</b><span>{m.name} <Chip value={diff} lowerIsBetter={m.lowerIsBetter} /></span>
</button>
