<script lang="ts">
  /**
   * Right-click menu. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <ContextMenu items={[{ label: "Copy", keys: "⌘C", onSelect: copy }, "-", { label: "Move to", items: [...] }]}>
   *     <div tabindex="0">Right-click me</div>
   *   </ContextMenu>
   *
   * Opens on right-click, long-press or the keyboard's menu key, stays inside the window, and moves
   * with the arrow keys.
   */
  import { type Snippet } from "svelte";
  import { type MenuItem, type Spot } from "./context-menu";
  import Menu from "./Menu.svelte";
  import "./context-menu.css";

  let { items, children }: { items: MenuItem[]; children?: Snippet } = $props();

  let spot = $state.raw<Spot | null>(null);
  let back = null as HTMLElement | null;
  let press: ReturnType<typeof setTimeout> | undefined;
  const close = () => {
    spot = null;
    back?.focus({ preventScroll: true });
  };
  const cancel = () => clearTimeout(press);

  $effect(() => {
    if (!spot) return;
    const away = (e: Event) => {
      if (!(e.target as Element).closest?.(".uv-ctx")) spot = null;
    };
    const gone = () => (spot = null);
    document.addEventListener("pointerdown", away);
    addEventListener("resize", gone);
    addEventListener("blur", gone);
    return () => {
      document.removeEventListener("pointerdown", away);
      removeEventListener("resize", gone);
      removeEventListener("blur", gone);
    };
  });

  function open(x: number, y: number) {
    back = document.activeElement as HTMLElement;
    spot = { x, y };
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  style="display: contents"
  oncontextmenu={(e) => {
    e.preventDefault();
    /* the menu key reports no position: open beside the focused element */
    const r = e.clientX || e.clientY ? null : (e.target as Element).getBoundingClientRect();
    open(r ? r.right : e.clientX, r ? r.top : e.clientY);
  }}
  onpointerdown={(e) => {
    cancel();
    if (e.pointerType === "touch") {
      const { clientX: x, clientY: y } = e;
      press = setTimeout(() => open(x, y), 480);
    }
  }}
  onpointermove={(e) => {
    if (Math.hypot(e.movementX, e.movementY) > 4) cancel();
  }}
  onpointerup={cancel}
  onpointercancel={cancel}
>
  {@render children?.()}
</div>
{#if spot}<Menu {items} {spot} onClose={close} />{/if}
