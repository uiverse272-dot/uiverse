<script lang="ts">
  /**
   * Drawer that becomes a sheet. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Drawer {open} onClose={() => (open = false)} title="Booking">{#snippet footer()}<button>Save</button>{/snippet}…</Drawer>
   *
   * Slides in from the side; on a phone it rises from the bottom and can be flicked away. It is a
   * native modal dialog, so focus stays inside and returns when it closes. Return false from
   * `onClose` to keep it open, for example while a form has unsaved changes.
   */
  import { type Snippet } from "svelte";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import "./side-drawer.css";

  let {
    open,
    onClose,
    title,
    subtitle,
    footer,
    children,
    closeLabel = "Close",
  }: {
    open: boolean;
    onClose: () => void | false;
    title: Rich;
    subtitle?: Rich;
    footer?: Rich;
    children?: Snippet;
    closeLabel?: string;
  } = $props();

  const id = $props.id();
  let dialog = $state<HTMLDialogElement>();

  $effect(() => {
    const el = dialog!;
    if (open && !el.open) {
      el.removeAttribute("style");
      el.showModal();
    } else if (!open && el.open) el.close();
  });

  /* drag the header: sideways on a wide screen, down on a phone */
  function drag(e: PointerEvent) {
    if ((e.target as Element).closest("button")) return;
    const el = dialog!,
      head = e.currentTarget as HTMLElement,
      start = e.timeStamp;
    const down = matchMedia("(max-width: 600px)").matches;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const from = down ? e.clientY : e.clientX;
    let d = 0;
    head.setPointerCapture(e.pointerId);
    el.dataset.drag = "";
    const move = (m: PointerEvent) => {
      d = down ? Math.max(0, m.clientY - from) : Math.max(0, (m.clientX - from) * sign);
      el.style.setProperty(down ? "--dy" : "--dx", `${down ? d : d * sign}px`);
    };
    const end = (m: PointerEvent) => {
      head.removeEventListener("pointermove", move);
      delete el.dataset.drag;
      const flicked = d > 130 || (d > 20 && d / (m.timeStamp - start) > 0.6);
      if (!flicked || onClose() === false) el.removeAttribute("style");
    };
    head.addEventListener("pointermove", move);
    head.addEventListener("lostpointercapture", end as EventListener, { once: true });
  }
</script>

<dialog
  bind:this={dialog}
  class="uv-drawer"
  aria-labelledby={id}
  oncancel={(e) => {
    e.preventDefault();
    onClose();
  }}
  onclick={(e) => {
    /* a click on the backdrop lands on the dialog itself */
    if (e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
  }}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <header onpointerdown={drag}>
    <div>
      <h2 {id}><RichText of={title} /></h2>
      {#if subtitle}<p><RichText of={subtitle} /></p>{/if}
    </div>
    <button type="button" class="uv-drawer-x" aria-label={closeLabel} onclick={() => onClose()}>
      <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
    </button>
  </header>
  <div class="uv-drawer-body">{@render children?.()}</div>
  {#if footer}<footer><RichText of={footer} /></footer>{/if}
</dialog>
