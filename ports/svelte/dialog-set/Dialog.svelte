<script lang="ts">
  /**
   * Dialog set. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Dialog {open} onClose={close} title="Leave without publishing?">…</Dialog>
   *   <ConfirmDialog {open} onClose={close} onConfirm={remove} title="Delete this project?" phrase="north-pier" />
   *
   * Built on the native dialog element, so the browser holds the focus, closes on Escape and gives
   * the focus back. With `sticky`, a click outside nudges the dialog instead of closing it.
   */
  import RichText from "./RichText.svelte";
  import type { DialogProps } from "./types";
  import "./dialog-set.css";

  let { open, onClose, title, children, sticky }: DialogProps = $props();

  const id = $props.id();
  let dialog = $state<HTMLDialogElement>();
  let back = null as Element | null;
  $effect(() => {
    if (!open) return;
    const el = dialog!;
    if (!el.open) {
      back = document.activeElement;
      el.showModal();
    }
    /* the browser gives the focus back on Escape; this covers your own setOpen(false) */
    const to = back as HTMLElement | null;
    return () => to?.focus();
  });

  function outside(e: MouseEvent) {
    const r = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
    return (
      e.target === (e.currentTarget as HTMLDialogElement) && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    );
  }
  function onClick(e: MouseEvent) {
    const el = e.currentTarget as HTMLDialogElement;
    if (!outside(e)) return;
    if (!sticky) return el.close();
    delete el.dataset.shake;
    void el.offsetWidth; /* restarts the animation */
    el.dataset.shake = "";
  }
</script>

{#if open}<dialog
    bind:this={dialog}
    class="uv-dialog"
    data-sticky={sticky || undefined}
    aria-labelledby={id}
    onclose={onClose}
    onclick={onClick}
    onmousedown={(e) => {
      if (outside(e)) e.preventDefault(); /* keeps the focus where it was */
    }}
  >
    <h2 {id}><RichText of={title} /></h2>
    {@render children?.()}
  </dialog>{/if}
