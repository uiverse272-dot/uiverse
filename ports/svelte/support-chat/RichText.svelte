<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Rich } from "./rich";

  let { of }: { of?: Rich } = $props();
</script>

{#if typeof of === "function"}{@render (of as Snippet)()}{:else if of && typeof of === "object"}{@render of.snippet(of.value)}{:else}{of}{/if}
