<script lang="ts">
  import { type Snippet } from "svelte";
  import RichText from "./RichText.svelte";
  import { bind } from "./rich";
  import type { Option } from "./types";
  import Icon from "./Icon.svelte";
  import "./sidebar-nav.css";

  /** A button and its menu. The popover closes itself on Escape or a click outside, and gives the focus back. */
  let {
    title,
    options,
    class: className = "",
    now,
    label,
    children,
  }: { title: string; options: Option[]; class?: string; now?: boolean; label?: string; children?: Snippet } = $props();

  const id = $props.id();
  const onKeyDown = (e: KeyboardEvent) => {
    const all = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(".uv-rail-opt")],
      i = all.indexOf(e.target as HTMLElement),
      n = all.length;
    if (e.key === "Tab") return (e.currentTarget as HTMLElement).hidePopover();
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    all[to].focus();
  };
</script>

{#snippet inner2(o: Option)}<RichText of={o.icon} /><span>
    {o.label}{#if o.note}<small>{o.note}</small>{/if}
  </span>{#if o.on}<Icon d="m5 12.5 4.5 4.5L19 7.5" />{/if}{/snippet}

{#snippet inner3(o: Option)}<RichText of={o.icon} /><span>
    {o.label}{#if o.note}<small>{o.note}</small>{/if}
  </span>{#if o.on}<Icon d="m5 12.5 4.5 4.5L19 7.5" />{/if}{/snippet}

<div class="uv-rail-cell">
  <button type="button" class={`uv-rail-row ${className}`} popovertarget={id} aria-haspopup="menu" aria-label={label} data-now={now || undefined}>
    {@render children?.()}
  </button>
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    {id}
    popover="auto"
    role="menu"
    aria-label={title}
    class="uv-rail-menu"
    onkeydown={onKeyDown}
    ontoggle={(e) => {
      if (e.newState === "open")
        (e.currentTarget.querySelector<HTMLElement>("[data-on]") ?? e.currentTarget.querySelector<HTMLElement>(".uv-rail-opt"))?.focus();
    }}
    onclick={(e) => (e.target as Element).closest(".uv-rail-opt") && e.currentTarget.hidePopover()}
  >
    <p aria-hidden="true">{title}</p>
    {#each options as o (o.href ? o.href : o.label)}{const inner = $derived(bind(inner2, o))}{const shared = $derived({
        class: "uv-rail-opt",
        tabindex: -1,
        onclick: o.pick,
        "data-on": o.on || undefined,
      })}{#if o.href}<a {...shared} role="menuitem" href={o.href} aria-current={o.on ? "page" : undefined}><RichText of={inner} /></a>{:else}<button
          {...shared}
          type="button"
          role="menuitemradio"
          aria-checked={o.on}
        >
          <RichText of={inner} />
        </button>{/if}{/each}
  </div>
</div>
