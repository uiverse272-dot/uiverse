<script lang="ts">
  import { type Snippet } from "svelte";
  import { pin, type Side } from "./smart-tooltip";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./smart-tooltip.css";

  let { trigger, label, side = "bottom", children }: { trigger: Rich; label: string; side?: Side; children?: Snippet } = $props();

  const id = $props.id();
  let open = $state(false);
  let box = $state<HTMLSpanElement>();
  let pop = $state<HTMLDivElement>();

  $effect(() => {
    const button = box!.firstElementChild;
    button?.setAttribute("aria-expanded", String(open));
    button?.setAttribute("aria-controls", id);
  });

  $effect(() => {
    if (!open) return;
    const target = box!.firstElementChild as HTMLElement;
    const el = pop!;
    const unpin = pin(el, target, side);
    el.querySelector<HTMLElement>("input, button, a[href], select, textarea")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => {
      if (!el.contains(e.target as Node) && !target.contains(e.target as Node)) open = false;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        open = false;
        target.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      unpin();
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<span bind:this={box} style="display: contents" onclick={() => (open = !open)}><RichText of={trigger} /></span>
<div bind:this={pop} {id} role="dialog" aria-label={label} popover="manual" class="uv-tip uv-pop">{@render children?.()}</div>
