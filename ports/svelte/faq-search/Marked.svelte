<script lang="ts">
  import { pieces } from "./faq-search";
  import "./faq-search.css";

  let { text, q }: { text: string; q: string } = $props();
</script>

{#each pieces(text, q) as [hit, part], i}{#if hit}<mark>{part}</mark>{:else}{part}{/if}{/each}
