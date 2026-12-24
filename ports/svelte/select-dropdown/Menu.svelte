<script lang="ts">
  import { onMount } from "svelte";
  import { buttonsIn, fold, isLetter, show, TICK } from "./select-dropdown";
  import RichText from "./RichText.svelte";
  import type { Entry, MenuItem } from "./types";
  import Icon from "./Icon.svelte";
  import Menu from "./Menu.svelte";
  import "./select-dropdown.css";

  /** A submenu gets `back` and `keep`; hovering opens it without moving the focus into it. */
  let {
    label,
    items,
    close,
    focus = true,
    back,
    keep,
  }: { label: string; items: MenuItem[]; close: () => void; focus?: boolean; back?: () => void; keep?: () => void } = $props();

  let pop = $state<HTMLDivElement>();
  let hover: ReturnType<typeof setTimeout> | undefined;
  let sub = $state.raw<{ at: number; focus: boolean } | null>(null);
  const slot = $derived(items.some((item) => item !== "-" && (item.icon || item.checked !== undefined)));
  const hold = () => clearTimeout(hover);
  onMount(() => () => clearTimeout(hover));
  $effect(() => {
    show(pop!);
    if (focus) buttonsIn(pop!)[0]?.focus({ preventScroll: true });
  });

  function onKeyDown(e: KeyboardEvent) {
    const menu = e.currentTarget as Element,
      all = buttonsIn(menu),
      i = all.indexOf(document.activeElement as HTMLElement),
      { key } = e;
    e.stopPropagation();
    if (isLetter(e)) return [...all.slice(i + 1), ...all].find((b) => fold(b.querySelector("span")!.textContent).startsWith(fold(key)))?.focus();
    if (key === "Enter" || key === " ") return;
    e.preventDefault();
    const flip = getComputedStyle(menu).direction === "rtl",
      into = flip ? "ArrowLeft" : "ArrowRight",
      out = flip ? "ArrowRight" : "ArrowLeft";
    const to = { ArrowDown: (i + 1) % all.length, ArrowUp: (i - 1 + all.length) % all.length, Home: 0, End: all.length - 1 }[key];
    if (to !== undefined) all[to].focus();
    else if (key === into) {
      if (all[i]?.ariaExpanded) all[i].click();
    } else if (back && (key === out || key === "Escape")) {
      (menu.previousElementSibling as HTMLElement).focus();
      back();
    } else if (key === "Escape" || key === "Tab") close();
  }
  function run(item: Entry, at: number) {
    hold();
    if (item.disabled) return;
    if (item.items) {
      sub = { at, focus: true };
      return;
    }
    if (item.checked === undefined || item.radio) close();
    item.onSelect?.();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="uv-sel-pop uv-sel-menu" popover="manual" role="menu" aria-label={label} bind:this={pop} onkeydown={onKeyDown} onpointerenter={keep}>
  {#each items as item, i}{#if item === "-"}<hr />{:else}<div role="none">
        <button
          type="button"
          tabindex={-1}
          role={item.checked === undefined ? "menuitem" : item.radio ? "menuitemradio" : "menuitemcheckbox"}
          aria-checked={item.checked}
          aria-disabled={item.disabled || undefined}
          data-danger={item.danger || undefined}
          aria-haspopup={item.items ? "menu" : undefined}
          aria-expanded={item.items ? sub?.at === i : undefined}
          onclick={() => run(item, i)}
          onpointerenter={(e) => {
            if (e.pointerType !== "mouse") return;
            if (!item.disabled) e.currentTarget.focus({ preventScroll: true });
            hold(); /* the wait leaves time to cut the corner into an open submenu */
            hover = setTimeout(() => (sub = item.items ? { at: i, focus: false } : null), item.items ? 90 : 240);
          }}
        >
          {#if slot}<i>
              {#if item.checked}<Icon d={TICK} />{:else}<RichText of={item.icon} />{/if}
            </i>{/if}<span>{item.label}</span>{#if item.items}<Icon d="m9 6 6 6-6 6" />{:else if item.keys}<b>{item.keys}</b>{/if}
        </button>{#if item.items && sub?.at === i}<Menu
            label={item.label}
            items={item.items}
            focus={sub.focus}
            {close}
            keep={hold}
            back={() => (sub = null)}
          />{/if}
      </div>{/if}{/each}
</div>
