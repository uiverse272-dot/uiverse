<script setup lang="ts">
/**
 * Drawer that becomes a sheet. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Drawer :open="open" @close="() => (open = false)" title="Booking" :footer="() => h('button', 'Save')">…</Drawer>
 *
 * Slides in from the side; on a phone it rises from the bottom and can be flicked away. It is a
 * native modal dialog, so focus stays inside and returns when it closes. Return false from
 * `onClose` to keep it open, for example while a form has unsaved changes.
 */
import { useId, useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./side-drawer.css";

const {
  open,
  onClose,
  title,
  subtitle,
  footer,
  closeLabel = "Close",
} = defineProps<{
  open: boolean;
  onClose: () => void | false;
  title?: Rich;
  subtitle?: Rich;
  footer?: Rich;

  closeLabel?: string;
}>();

const id = useId();
const dialog = useTemplateRef<HTMLDialogElement>("dialog");

useEffect(() => {
  const el = dialog.value!;
  if (open && !el.open) {
    el.removeAttribute("style");
    el.showModal();
  } else if (!open && el.open) el.close();
}, [() => open]);

/* drag the header: sideways on a wide screen, down on a phone */
function drag(e: PointerEvent) {
  if ((e.target as Element).closest("button")) return;
  const el = dialog.value!,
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

const onClick = (e: MouseEvent) => {
  /* a click on the backdrop lands on the dialog itself */
  if (e.target !== (e.currentTarget as HTMLDialogElement)) return;
  const r = (e.currentTarget as HTMLDialogElement).getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
};
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-drawer"
    :aria-labelledby="id"
    @cancel="
      (e) => {
        e.preventDefault();
        onClose();
      }
    "
    @click="onClick"
  >
    <header @pointerdown="drag">
      <div>
        <h2 :id="id">
          <slot name="title"><RichText :of="title" /></slot>
        </h2>
        <p v-if="subtitle || $slots.subtitle">
          <slot name="subtitle"><RichText :of="subtitle" /></slot>
        </p>
      </div>
      <button type="button" class="uv-drawer-x" :aria-label="closeLabel" @click="onClose()">
        <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </header>
    <div class="uv-drawer-body"><slot /></div>
    <footer v-if="footer || $slots.footer">
      <slot name="footer"><RichText :of="footer" /></slot>
    </footer>
  </dialog>
</template>
