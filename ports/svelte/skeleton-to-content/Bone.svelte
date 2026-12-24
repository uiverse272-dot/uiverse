<script lang="ts">
  import { getContext, type Snippet } from "svelte";
  import "./skeleton-to-content.css";

  let {
    as: Tag = "span",
    lines,
    clamp,
    width,
    delay = 0,
    style,
    children,
  }: {
    /** "span" is allowed inside headings and paragraphs; use "div" around block content */
    as?: "span" | "div";
    /** room for this many lines of text */
    lines?: number;
    /** cut longer text at `lines`, so it cannot push anything down */
    clamp?: boolean;
    /** width of the grey bar only, for example "120px" */
    width?: string;
    /** ms to wait before showing, so pieces arrive one after another */
    delay?: number;
    /** for the box itself: a height, a width, a border radius */
    style?: string;
    children?: Snippet;
  } = $props();

  const loading = getContext<(() => boolean) | undefined>("uv-skeleton");
</script>

<svelte:element
  this={Tag}
  class="uv-bone"
  data-loading={loading?.() || undefined}
  style="--_d: {delay}ms; {style ?? ''}"
  style:--_n={lines}
  style:--_w={width}
>
  <svelte:element this={Tag} class="uv-bone-real" data-clamp={(clamp && !!lines) || undefined}>{@render children?.()}</svelte:element><span
    class="uv-bone-cover"
    data-lines={lines}
    aria-hidden="true"
  >
    {#each { length: lines ?? 1 } as _, i}<i></i>{/each}
  </span>
</svelte:element>
