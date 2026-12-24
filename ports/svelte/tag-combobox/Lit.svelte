<script lang="ts">
  import "./tag-combobox.css";

  let { text, find }: { text: string; find: string } = $props();

  const i = $derived(find ? text.toLowerCase().indexOf(find.toLowerCase()) : -1);
</script>

{#if i < 0}{text}{:else}{text.slice(0, i)}<mark>{text.slice(i, i + find.length)}</mark>{text.slice(i + find.length)}{/if}
