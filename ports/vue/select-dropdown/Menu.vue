<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, useTemplateRef } from "vue";
import { buttonsIn, fold, isLetter, show, TICK } from "./select-dropdown";
import { RichText } from "./rich";
import type { Entry, MenuItem } from "./types";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import Menu from "./Menu.vue";
import "./select-dropdown.css";

/** A submenu gets `back` and `keep`; hovering opens it without moving the focus into it. */
const {
  label,
  items,
  close,
  focus = true,
  back,
  keep,
} = defineProps<{ label: string; items: MenuItem[]; close: () => void; focus?: boolean; back?: () => void; keep?: () => void }>();

const pop = useTemplateRef<HTMLDivElement>("pop");
let hover: ReturnType<typeof setTimeout> | undefined;
const sub = shallowRef<{ at: number; focus: boolean } | null>(null);
const slot = computed(() => items.some((item) => item !== "-" && (item.icon || item.checked !== undefined)));
const hold = () => clearTimeout(hover);
onBeforeUnmount(() => clearTimeout(hover));
useEffect(() => {
  show(pop.value);
  if (focus) buttonsIn(pop.value!)[0]?.focus({ preventScroll: true });
}, [() => focus]);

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
    sub.value = { at, focus: true };
    return;
  }
  if (item.checked === undefined || item.radio) close();
  item.onSelect?.();
}

const onPointerenter = (item: Entry, i: number) => (e: PointerEvent) => {
  if (e.pointerType !== "mouse") return;
  if (!item.disabled) (e.currentTarget as HTMLButtonElement).focus({ preventScroll: true });
  hold(); /* the wait leaves time to cut the corner into an open submenu */
  hover = setTimeout(() => (sub.value = item.items ? { at: i, focus: false } : null), item.items ? 90 : 240);
};
</script>

<template>
  <div class="uv-sel-pop uv-sel-menu" popover="manual" role="menu" :aria-label="label" ref="pop" @keydown="onKeyDown" @pointerenter="keep">
    <template v-for="(item, i) in items" :key="i"
      ><hr v-if="item === '-'" />
      <div v-else role="none">
        <button
          type="button"
          :tabindex="-1"
          :role="item.checked === undefined ? 'menuitem' : item.radio ? 'menuitemradio' : 'menuitemcheckbox'"
          :aria-checked="item.checked"
          :aria-disabled="item.disabled || undefined"
          :data-danger="item.danger || undefined"
          :aria-haspopup="item.items ? 'menu' : undefined"
          :aria-expanded="item.items ? sub?.at === i : undefined"
          @click="run(item, i)"
          @pointerenter="(e) => onPointerenter(item, i)(e)"
        >
          <i v-if="slot"><Icon v-if="item.checked" :d="TICK" /><RichText v-else :of="item.icon" /></i><span>{{ item.label }}</span
          ><Icon v-if="item.items" d="m9 6 6 6-6 6" /><b v-else-if="item.keys">{{ item.keys }}</b></button
        ><Menu
          v-if="item.items && sub?.at === i"
          :label="item.label"
          :items="item.items"
          :focus="sub.focus"
          :close="close"
          :keep="hold"
          :back="() => (sub = null)"
        /></div
    ></template>
  </div>
</template>
