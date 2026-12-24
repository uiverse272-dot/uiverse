<script lang="ts">
  import { type MenuItem, type Spot } from "./context-menu";
  import Menu from "./Menu.svelte";
  import "./context-menu.css";

  let { items, spot, onClose, onBack }: { items: MenuItem[]; spot: Spot; onClose: () => void; onBack?: () => void } = $props();

  let menu = $state<HTMLDivElement>();
  let sub = $state.raw<{ at: number; spot: Spot } | null>(null);

  /* measured before paint: flip away from an edge instead of spilling over it */
  $effect(() => {
    const el = menu!;
    const { offsetWidth: w, offsetHeight: h } = el;
    el.style.left = `${Math.max(8, spot.x + w > innerWidth - 8 ? (spot.left ?? spot.x) - w : spot.x)}px`;
    el.style.top = `${Math.max(8, Math.min(spot.y, innerHeight - h - 8))}px`;
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  });

  function openSub(at: number, button: HTMLElement) {
    const r = button.getBoundingClientRect();
    sub = { at, spot: { x: r.right + 2, y: r.top - 5, left: r.left - 2 } };
  }
  function onKeyDown(e: KeyboardEvent) {
    if (!menu!.contains(e.target as Node)) return; /* bubbled out of the submenu's portal */
    e.stopPropagation();
    const all = [...menu!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      all[(i + step + all.length) % all.length].focus();
    } else if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowLeft" && onBack) onBack();
    else if (e.key === "ArrowRight" && all[i]?.getAttribute("aria-haspopup")) all[i].click();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="uv-ctx" role="menu" bind:this={menu} onkeydown={onKeyDown} oncontextmenu={(e) => e.preventDefault()}>
  {#each items as item, i}{#if item === "-"}<hr />{:else}{const kids = $derived(item.items)}<button
        type="button"
        disabled={item.disabled}
        data-danger={item.danger || undefined}
        role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
        aria-checked={item.checked}
        aria-haspopup={kids ? "menu" : undefined}
        aria-expanded={kids ? sub?.at === i : undefined}
        onpointerenter={(e) => {
          if (e.pointerType !== "mouse") return;
          e.currentTarget.focus();
          if (kids) openSub(i, e.currentTarget);
          else sub = null;
        }}
        onclick={(e) => {
          if (kids) return openSub(i, e.currentTarget);
          onClose();
          item.onSelect?.();
        }}
      >
        <span>
          {#if item.checked}<svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg>{/if}
        </span>{item.label}{#if kids}<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg>{:else}<kbd>{item.keys}</kbd>{/if}
      </button>{/if}{/each}
</div>
{#if sub}{#key sub.at}<Menu
      items={(items[sub.at] as Exclude<MenuItem, "-">).items!}
      spot={sub.spot}
      {onClose}
      onBack={() => {
        sub = null;
        menu?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
      }}
    />{/key}{/if}
