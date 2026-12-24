<script lang="ts">
  /**
   * Skeleton to content. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Skeleton loading={!post} label="Post"><h3><Bone lines={2}>{post?.title}</Bone></h3></Skeleton>
   *
   * Write the layout once: each Bone covers its own children until the content is there, then fades away.
   * It takes the size of what it wraps. Where nothing exists yet, reserve the room with `lines` (in the font around it)
   * or a height in `style`; that room is kept afterwards, so nothing below moves. What is inside a loading Skeleton cannot
   * be used or read, so keep buttons that must work outside. Put one Skeleton around a whole list: each one announces itself.
   */
  import { setContext, untrack, type Snippet } from "svelte";
  import "./skeleton-to-content.css";

  let {
    loading,
    label,
    children,
    loadingText,
    loadedText,
  }: {
    loading: boolean;
    /** what is loading, for screen readers */
    label: string;
    children?: Snippet;
    loadingText?: string;
    loadedText?: string;
  } = $props();

  /* every Bone inside reads this */
  setContext("uv-skeleton", () => loading);

  /* content that was there from the start has nothing to announce */
  let seen = $state(untrack(() => loading));
  $effect(() => {
    if (loading) seen = true;
  });
</script>

<div aria-busy={loading} style="position: relative">
  <span class="uv-bone-sr" role="status">{loading ? (loadingText ?? `Loading ${label}`) : seen ? (loadedText ?? `${label} loaded`) : ""}</span>
  <div inert={loading}>{@render children?.()}</div>
</div>
