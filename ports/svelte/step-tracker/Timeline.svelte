<script lang="ts">
  import { stateOf } from "./step-tracker";
  import "./step-tracker.css";

  /** Set `at` to `events.length` once everything has happened. */
  let { events, at, label }: { events: { title: string; note?: string }[]; at: number; label: string } = $props();
</script>

<ol class="uv-steps uv-steps-time" aria-label={label}>
  {#each events as e, i (e.title)}<li data-state={stateOf(i, at)} aria-current={i === at ? "step" : undefined}>
      <b>{e.title}</b><span>{e.note}</span>
    </li>{/each}
</ol>
