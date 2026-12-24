<script lang="ts">
  import { pieces } from "./comment-thread";
  import "./comment-thread.css";

  let { text, people }: { text: string; people: string[] } = $props();
</script>

{#each pieces(text, people) as [tag, part], i}{#if tag === "code"}<code>{part}</code>{:else if tag === "b"}<b>
      {part}
    </b>{:else if tag === "span"}<span>{part}</span>{:else}{part}{/if}{/each}
