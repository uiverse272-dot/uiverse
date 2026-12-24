<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { say, type Text } from "./shop-filters";
  import Icon from "./Icon.svelte";
  import "./shop-filters.css";

  let { text, count, onClear, onClose, children }: { text: Text; count: number; onClear?: () => void; onClose: () => void; children?: Snippet } =
    $props();

  let dialog = $state<HTMLDialogElement>();
  onMount(() => {
    if (!dialog!.open) dialog!.showModal();
  });
  const close = () => dialog!.close();
</script>

<dialog
  bind:this={dialog}
  class="uv-shop-sheet"
  aria-label={text.filters}
  onclose={onClose}
  onclick={(e) => {
    if (e.target === e.currentTarget) close();
  }}
>
  <header>
    <h2>{text.filters}</h2>
    <button type="button" aria-label={text.close} onclick={close}><Icon d="M6 6l12 12M18 6 6 18" /></button>
  </header>
  {@render children?.()}
  <footer>
    {#if onClear}<button type="button" class="uv-shop-clear" onclick={onClear}>{text.clear}</button>{/if}<button
      type="button"
      class="uv-shop-go"
      onclick={close}
    >
      <span aria-live="polite">{say(text.show, { n: count })}</span>
    </button>
  </footer>
</dialog>
