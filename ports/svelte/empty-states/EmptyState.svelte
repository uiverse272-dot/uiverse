<script lang="ts">
  /**
   * Empty states. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <EmptyState art={projects} title="No projects yet" action={{ label: "Create project", onClick: create }}>A project keeps a plan and its files in one place.</EmptyState>
   *
   * If `onClick` returns a promise the button waits for it, and shows the message if it fails. The six drawings
   * (Projects, Search, Inbox, Offline, Access, Upload) are plain SVG components that also work alone. They drift, and lean toward the pointer
   * inside an EmptyState. Keep the ones you use and delete the rest.
   */
  import { type Snippet } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { EmptyAction } from "./types";
  import { left } from "./left";
  import "./empty-states.css";

  let {
    art,
    title,
    children,
    action,
    secondary,
    suggestions,
    note,
    level = 2,
  }: {
    art?: Rich;
    title: Rich;
    /** what happened and what to do about it */
    children?: Snippet;
    action?: EmptyAction;
    secondary?: EmptyAction;
    /** smaller ways out, each with a few words on why */
    suggestions?: { label: string; hint?: string; onClick: () => void }[];
    note?: Rich;
    /** of the heading, to fit your page */
    level?: 1 | 2 | 3 | 4;
  } = $props();

  let root = $state<HTMLDivElement>();
  let heading = $state<HTMLHeadingElement>();
  let inside = false;
  let busy = $state("");
  let error = $state("");
  const Heading = $derived(`h${level}` as const);

  /* the new state may not have the button that had the focus: carry on from its title */
  $effect(() => {
    void title;
    if (inside && document.activeElement === document.body) heading!.focus({ preventScroll: true });
  });

  async function run(a: EmptyAction) {
    if (busy) return;
    error = "";
    busy = a.label;
    try {
      await a.onClick();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      busy = "";
    }
  }
  function lean(e: PointerEvent) {
    if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = (root!.querySelector(".uv-empty-art") ?? root!).getBoundingClientRect();
    const by = (distance: number, reach: number) => Math.max(-1, Math.min(1, distance / reach)).toFixed(3);
    root!.style.setProperty("--_px", by(e.clientX - box.left - box.width / 2, 260));
    root!.style.setProperty("--_py", by(e.clientY - box.top - box.height / 2, 200));
  }
  function rest() {
    root!.style.removeProperty("--_px");
    root!.style.removeProperty("--_py");
  }
</script>

{#snippet button(a: EmptyAction, main?: boolean)}<button type="button" data-main={main} aria-disabled={!!busy} onclick={() => run(a)}>
    {#if busy === a.label}<i aria-hidden="true"></i>{:else}<RichText of={a.icon} />{/if}{a.label}
  </button>{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="uv-empty"
  bind:this={root}
  onfocusin={() => {
    inside = true;
  }}
  onfocusout={(e) =>
    left(e, () => {
      inside = false;
    })}
  onpointermove={lean}
  onpointerleave={rest}
>
  <RichText of={art} /><svelte:element this={Heading} bind:this={heading} tabindex={-1}><RichText of={title} /></svelte:element>{#if children}<div
      class="uv-empty-body"
    >
      {@render children?.()}
    </div>{/if}{#if suggestions?.length}<ul role="list">
      {#each suggestions as s (s.label)}<li><button type="button" onclick={s.onClick}>{s.label}</button>{s.hint}</li>{/each}
    </ul>{/if}{#if action || secondary}<div class="uv-empty-acts">
      {#if action}{@render button(action, true)}{/if}{#if secondary}{@render button(secondary)}{/if}
    </div>{/if}
  <p class="uv-empty-error" role="status">{error}</p>
  {#if note}<div class="uv-empty-note"><RichText of={note} /></div>{/if}
</div>
