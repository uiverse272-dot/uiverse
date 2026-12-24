<script lang="ts">
  import "./json-viewer.css";

  let { text, q }: { text: string; q: string } = $props();

  const i = $derived(q ? text.toLowerCase().indexOf(q) : -1);
</script>

{#if i < 0}{text}{:else}{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}{/if}
