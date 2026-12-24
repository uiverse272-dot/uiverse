<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Rich } from "./rich";
  import Self from "./RichText.svelte";

  let { of }: { of?: Rich } = $props();
</script>

{#if typeof of === "function"}{@render (of as Snippet)()}{:else if Array.isArray(of)}{#each of as part}<Self
      of={part}
    />{/each}{:else if of && typeof of === "object"}{@render of.snippet(of.value)}{:else}{of}{/if}
