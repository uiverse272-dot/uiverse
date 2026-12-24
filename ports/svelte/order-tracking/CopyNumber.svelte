<script lang="ts">
  import { type Text, TICK } from "./order-tracking";
  import Icon from "./Icon.svelte";
  import "./order-tracking.css";

  let { number, text }: { number: string; text: Text } = $props();

  let said = $state("");
  let code = $state<HTMLElement>();
  $effect(() => {
    if (!said) return;
    const timer = setTimeout(() => (said = ""), 1800);
    return () => clearTimeout(timer);
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(number.replace(/\s/g, ""));
      said = text.copied;
    } catch {
      /* no permission, or a page without https: select it, so it can be copied by hand */
      getSelection()?.selectAllChildren(code!);
      said = text.selected;
    }
  }
</script>

<div class="uv-trk-num">
  <b bind:this={code} dir="ltr">{number}</b><button type="button" onclick={copy}>
    <Icon
      d={said
        ? TICK
        : "M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"}
    /><span aria-live="polite">{said || text.copy}</span>
  </button>
</div>
