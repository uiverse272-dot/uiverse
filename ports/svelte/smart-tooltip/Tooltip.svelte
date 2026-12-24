<script lang="ts">
  /**
   * Tooltip and popover that find room. Uiverse Originals, MIT: free to use and adapt.
   * Svelte 5, no dependencies.
   *
   *   <Tooltip text="Undo" keys="⌘Z"><button aria-label="Undo">…</button></Tooltip>
   *   <Popover label="View options">{#snippet trigger()}<button>View</button>{/snippet}…</Popover>
   *
   * The bubble tries the side you ask for, then its opposite, then the others, slides along the edge
   * to stay in the window, and keeps its arrow on the target. Both use the browser's top layer, so
   * no overflow or z-index can cut them off.
   */
  import { onMount, type Snippet } from "svelte";
  import { hidden, pin, type Side } from "./smart-tooltip";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./smart-tooltip.css";

  let { text, keys, side = "top", delay = 350, children }: { text: Rich; keys?: string; side?: Side; delay?: number; children?: Snippet } = $props();

  const id = $props.id();
  let box = $state<HTMLSpanElement>();
  let tip = $state<HTMLSpanElement>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let unpin: (() => void) | undefined;

  function hide() {
    clearTimeout(timer);
    if (unpin) hidden.at = Date.now();
    unpin?.();
    unpin = undefined;
  }
  function show() {
    hide();
    timer = setTimeout(
      () => {
        unpin = pin(tip!, box!.firstElementChild!, side);
      },
      Date.now() - hidden.at < 300 ? 0 : delay,
    );
  }
  onMount(() => {
    box!.firstElementChild?.setAttribute("aria-describedby", id);
    return () => {
      clearTimeout(timer);
      unpin?.();
    };
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span
  bind:this={box}
  style="display: contents"
  onpointerenter={(e) => e.pointerType === "mouse" && show()}
  onpointerleave={hide}
  onpointerdown={hide}
  onfocusin={show}
  onfocusout={hide}
  onkeydown={(e) => e.key === "Escape" && hide()}
>
  {@render children?.()}
</span><span bind:this={tip} {id} role="tooltip" popover="manual" class="uv-tip">
  <RichText of={text} />{#if keys}<kbd>{keys}</kbd>{/if}
</span>
