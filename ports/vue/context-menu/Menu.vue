<script setup lang="ts">
import { shallowRef, useTemplateRef } from "vue";
import { type MenuItem, type Spot } from "./context-menu";
import { useEffect } from "./effect";
import Menu from "./Menu.vue";
import "./context-menu.css";

const { items, spot, onClose, onBack } = defineProps<{ items: MenuItem[]; spot: Spot; onClose: () => void; onBack?: () => void }>();

const menu = useTemplateRef<HTMLDivElement>("menu");
const sub = shallowRef<{ at: number; spot: Spot } | null>(null);

/* measured before paint: flip away from an edge instead of spilling over it */
useEffect(() => {
  const el = menu.value!;
  const { offsetWidth: w, offsetHeight: h } = el;
  el.style.left = `${Math.max(8, spot.x + w > innerWidth - 8 ? (spot.left ?? spot.x) - w : spot.x)}px`;
  el.style.top = `${Math.max(8, Math.min(spot.y, innerHeight - h - 8))}px`;
  el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
}, [() => spot]);

function openSub(at: number, button: HTMLElement) {
  const r = button.getBoundingClientRect();
  sub.value = { at, spot: { x: r.right + 2, y: r.top - 5, left: r.left - 2 } };
}
function onKeyDown(e: KeyboardEvent) {
  if (!menu.value!.contains(e.target as Node)) return; /* bubbled out of the submenu's portal */
  e.stopPropagation();
  const all = [...menu.value!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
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

const kidsOf = (item: {
  label: string;
  onSelect?: (() => void) | undefined;
  keys?: string | undefined;
  checked?: boolean | undefined;
  disabled?: boolean | undefined;
  danger?: boolean | undefined;
  items?: MenuItem[] | undefined;
}) => item.items;
const onPointerenter =
  (
    item: {
      label: string;
      onSelect?: (() => void) | undefined;
      keys?: string | undefined;
      checked?: boolean | undefined;
      disabled?: boolean | undefined;
      danger?: boolean | undefined;
      items?: MenuItem[] | undefined;
    },
    i: number,
  ) =>
  (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    (e.currentTarget as HTMLButtonElement).focus();
    if (kidsOf(item)) openSub(i, e.currentTarget as HTMLButtonElement);
    else sub.value = null;
  };
const onClick =
  (
    item: {
      label: string;
      onSelect?: (() => void) | undefined;
      keys?: string | undefined;
      checked?: boolean | undefined;
      disabled?: boolean | undefined;
      danger?: boolean | undefined;
      items?: MenuItem[] | undefined;
    },
    i: number,
  ) =>
  (e: MouseEvent) => {
    if (kidsOf(item)) return openSub(i, e.currentTarget as HTMLButtonElement);
    onClose();
    item.onSelect?.();
  };
</script>

<template>
  <Teleport to="body"
    ><div class="uv-ctx" role="menu" ref="menu" @keydown="onKeyDown" @contextmenu="(e) => e.preventDefault()">
      <template v-for="(item, i) in items" :key="i"
        ><hr v-if="item === '-'" />
        <button
          v-else
          type="button"
          :disabled="item.disabled"
          :data-danger="item.danger || undefined"
          :role="item.checked === undefined ? 'menuitem' : 'menuitemcheckbox'"
          :aria-checked="item.checked"
          :aria-haspopup="kidsOf(item) ? 'menu' : undefined"
          :aria-expanded="kidsOf(item) ? sub?.at === i : undefined"
          @pointerenter="(e) => onPointerenter(item, i)(e)"
          @click="(e) => onClick(item, i)(e)"
        >
          <span
            ><svg v-if="item.checked" viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg></span
          >{{ item.label }}<svg v-if="kidsOf(item)" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg><kbd v-else>{{ item.keys }}</kbd>
        </button></template
      >
    </div>
    <Menu
      v-if="sub"
      :key="sub.at"
      :items="(items[sub.at] as Exclude<MenuItem, '-'>).items!"
      :spot="sub.spot"
      @close="onClose"
      @back="
        () => {
          sub = null;
          menu?.querySelector<HTMLButtonElement>('[aria-expanded=&quot;true&quot;]')?.focus();
        }
      "
  /></Teleport>
</template>
