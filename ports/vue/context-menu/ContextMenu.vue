<script setup lang="ts">
/**
 * Right-click menu. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ContextMenu :items="[{ label: 'Copy', keys: '⌘C', onSelect: copy }, '-', { label: 'Move to', items: [...] }]">
 *     <div tabindex="0">Right-click me</div>
 *   </ContextMenu>
 *
 * Opens on right-click, long-press or the keyboard's menu key, stays inside the window, and moves
 * with the arrow keys.
 */
import { shallowRef } from "vue";
import { type MenuItem, type Spot } from "./context-menu";
import { useEffect } from "./effect";
import Menu from "./Menu.vue";
import "./context-menu.css";

const { items } = defineProps<{ items: MenuItem[] }>();

const spot = shallowRef<Spot | null>(null);
let back = null as HTMLElement | null;
let press: ReturnType<typeof setTimeout> | undefined;
const close = () => {
  spot.value = null;
  back?.focus({ preventScroll: true });
};
const cancel = () => clearTimeout(press);

useEffect(() => {
  if (!spot.value) return;
  const away = (e: Event) => {
    if (!(e.target as Element).closest?.(".uv-ctx")) spot.value = null;
  };
  const gone = () => (spot.value = null);
  document.addEventListener("pointerdown", away);
  addEventListener("resize", gone);
  addEventListener("blur", gone);
  return () => {
    document.removeEventListener("pointerdown", away);
    removeEventListener("resize", gone);
    removeEventListener("blur", gone);
  };
}, [spot]);

function open(x: number, y: number) {
  back = document.activeElement as HTMLElement;
  spot.value = { x, y };
}

const onContextmenu = (e: MouseEvent) => {
  e.preventDefault();
  /* the menu key reports no position: open beside the focused element */
  const r = e.clientX || e.clientY ? null : (e.target as Element).getBoundingClientRect();
  open(r ? r.right : e.clientX, r ? r.top : e.clientY);
};
const onPointerdown = (e: PointerEvent) => {
  cancel();
  if (e.pointerType === "touch") {
    const { clientX: x, clientY: y } = e;
    press = setTimeout(() => open(x, y), 480);
  }
};
</script>

<template>
  <div
    style="display: contents"
    @contextmenu="onContextmenu"
    @pointerdown="onPointerdown"
    @pointermove="
      (e) => {
        if (Math.hypot(e.movementX, e.movementY) > 4) cancel();
      }
    "
    @pointerup="cancel"
    @pointercancel="cancel"
  >
    <slot />
  </div>
  <Menu v-if="spot" :items="items" :spot="spot" @close="close" />
</template>
