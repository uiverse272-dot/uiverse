<script lang="ts">
  import { type Snippet } from "svelte";
  import { away } from "./select-dropdown";
  import type { MenuItem } from "./types";
  import Menu from "./Menu.svelte";
  import "./select-dropdown.css";

  let {
    label,
    items,
    children,
  }: { label: string; items: MenuItem[]; /** what the button shows, when it is not just the label */ children?: Snippet } = $props();

  let root = $state<HTMLDivElement>();
  let button = $state<HTMLButtonElement>();
  let open = $state(false);
  $effect(() => (open ? away(root!, () => (open = false)) : undefined));
</script>

<div class="uv-sel" bind:this={root}>
  <button
    bind:this={button}
    type="button"
    class="uv-sel-btn"
    aria-label={label}
    aria-haspopup="menu"
    aria-expanded={open}
    onclick={() => (open = !open)}
    onkeydown={(e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        open = true;
      }
    }}
  >
    {#if children}{@render children()}{:else}{label}{/if}
  </button>{#if open}<Menu
      {label}
      {items}
      close={() => {
        open = false;
        button?.focus();
      }}
    />{/if}
</div>
