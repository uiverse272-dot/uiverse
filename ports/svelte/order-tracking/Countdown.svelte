<script lang="ts">
  import { untrack } from "svelte";
  import "./order-tracking.css";

  let { from, format }: { from: number; format: (seconds: number) => string } = $props();

  let left = $state(untrack(() => from));
  $effect(() => {
    void from;
    const start = performance.now();
    const timer = setInterval(() => (left = Math.max(0, from - Math.floor((performance.now() - start) / 1000))), 1000);
    return () => clearInterval(timer);
  });
</script>

<span>{format(left)}</span>
