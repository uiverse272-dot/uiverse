<script lang="ts">
  import { onMount } from "svelte";
  import Icon from "./Icon.svelte";
  import "./faq-accordion.css";

  let { id }: { id: string } = $props();

  let said = $state("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));
  async function copy() {
    const url = new URL(location.href);
    url.hash = id;
    try {
      await navigator.clipboard.writeText(url.href);
      said = "Link copied";
    } catch {
      said = "Couldn't copy";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (said = ""), 1800);
  }
</script>

<button type="button" onclick={copy}>
  <Icon d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" /><span aria-live="polite">
    {said || "Copy link"}
  </span>
</button>
