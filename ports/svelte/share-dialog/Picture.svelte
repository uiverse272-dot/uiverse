<script lang="ts">
  import { mail, tones } from "./share-dialog";
  import Icon from "./Icon.svelte";
  import "./share-dialog.css";

  let { name }: { name?: string } = $props();

  const [background, color] = $derived(tones[[...name!].reduce((n, c) => n + c.charCodeAt(0), 0) % tones.length]);
</script>

{#if !name}<span class="uv-shar-pic" aria-hidden="true"><Icon d={mail} /></span>{:else}<span
    class="uv-shar-pic"
    aria-hidden="true"
    style:background
    style:color
  >
    {name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")}
  </span>{/if}
