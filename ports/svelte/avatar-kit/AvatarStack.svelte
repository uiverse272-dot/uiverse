<script lang="ts">
  import Avatar from "./Avatar.svelte";
  import "./avatar-kit.css";

  /** Overlapping faces that fan out under the pointer, with a button for the rest. */
  let { names, max = 5 }: { names: string[]; max?: number } = $props();

  let all = $state(false);
  const rest = $derived(names.length - max);
</script>

<div class="uv-av-stack">
  {#each names.slice(0, all ? undefined : max) as n (n)}<Avatar name={n} />{/each}{#if rest > 0}<button
      type="button"
      aria-expanded={all}
      aria-label={all ? "Show fewer" : `Show ${rest} more`}
      onclick={() => (all = !all)}
    >
      {all ? "−" : `+${rest}`}
    </button>{/if}
</div>
