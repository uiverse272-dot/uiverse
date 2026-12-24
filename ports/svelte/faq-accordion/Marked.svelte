<script lang="ts">
  import { pieces } from "./faq-accordion";
  import "./faq-accordion.css";

  let { text, words }: { text: string; words: string[] } = $props();
</script>

{#each pieces(text, words) as [hit, part], i}{#if hit}<mark>{part}</mark>{:else}{part}{/if}{/each}
