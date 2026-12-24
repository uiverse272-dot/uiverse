<script setup lang="ts">
/**
 * Mega menu navbar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <MegaNav brand="Portage" :items="[{ label: 'Product', columns: [{ links }] }, { label: 'Pricing', href: '/pricing' }]" :actions="actions" />
 *
 * There is one dropdown: it changes its width, height and place as you move between menus. Hover
 * opens it, a click pins it, arrow keys move through it. Where the bar is under 768px wide the same
 * links go in a drawer. The bar sticks to the top of the element it is in.
 */
import { h, shallowRef, useId, useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import type { MegaItem, MegaMenu } from "./types";
import { useEffect } from "./effect";
import Chevron from "./Chevron.vue";
import "./mega-nav.css";

const {
  brand,
  home = "/",
  items,
  actions = [],
  current,
  label = "Main",
} = defineProps<{
  brand?: Rich;
  home?: string;
  items: MegaItem[];
  /** the buttons at the end; only the primary one stays when space runs out */
  actions?: { label: string; href: string; primary?: boolean }[];
  /** the href of the page you're on */
  current?: string;
  label?: string;
}>();

const id = useId();
/* `at` outlives `open`, so the panel is still there while it fades. `morph` is off for a first
     opening, which appears in place instead of travelling from the last one. */
const menu = shallowRef({ at: -1, open: false, morph: false });
const nav = useTemplateRef<HTMLElement>("nav");
const box = useTemplateRef<HTMLDivElement>("box");
const drawer = useTemplateRef<HTMLDialogElement>("drawer");
const burger = useTemplateRef<HTMLButtonElement>("burger");
let timer = 0;
let pinned = false;
let enter = false;
const tops = () => [...nav.value!.querySelectorAll<HTMLElement>(".uv-mega-top")];
const inPanel = (i: number) => [...box.value!.querySelectorAll<HTMLElement>(`[data-i="${i}"] :is(a[href], button:enabled)`)];

function show(i: number, how: { pin?: boolean; enter?: boolean } = {}) {
  clearTimeout(timer);
  pinned = !!how.pin || (menu.value.open && pinned);
  if (menu.value.open && i === menu.value.at) {
    if (how.enter) inPanel(i)[0]?.focus({ preventScroll: true });
    return;
  }
  enter = !!how.enter;
  menu.value = { at: i, open: true, morph: menu.value.open };
}
function close() {
  clearTimeout(timer);
  if (!menu.value.open) return;
  /* the panel is about to be out of reach, so focus must not stay in it */
  if (box.value!.contains(document.activeElement)) tops()[menu.value.at].focus({ preventScroll: true });
  pinned = false;
  menu.value = { at: menu.value.at, open: false, morph: menu.value.morph };
}

useEffect(() => {
  if (menu.value.at < 0) return;
  const el = box.value!,
    root = el.closest<HTMLElement>(".uv-mega")!,
    panel = el.querySelector<HTMLElement>(`[data-i="${menu.value.at}"]`)!;
  const place = () => {
    const w = panel.offsetWidth,
      r = root.getBoundingClientRect(),
      t = tops()[menu.value.at].getBoundingClientRect();
    const middle = t.left + t.width / 2 - r.left;
    const x = Math.round(Math.max(16 - r.left, Math.min(middle - w / 2, document.documentElement.clientWidth - 16 - w - r.left)));
    const vars = { "--w": w, "--h": panel.offsetHeight, "--x": x, "--nx": Math.round(Math.max(20, Math.min(w - 20, middle - x))) };
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, `${v}px`);
  };
  place();
  if (enter) inPanel(menu.value.at)[0]?.focus({ preventScroll: true });
  enter = false;
  const size = new ResizeObserver(place);
  size.observe(root);
  size.observe(panel);
  return () => size.disconnect();
}, [() => menu.value.at]);

useEffect(() => {
  if (!menu.value.open) return;
  const shut = () => (menu.value = { ...menu.value, open: false });
  const key = (e: globalThis.KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    if (nav.value!.contains(document.activeElement)) tops()[menu.value.at].focus({ preventScroll: true });
    shut();
  };
  const press = (e: PointerEvent) => {
    if (!nav.value!.contains(e.target as Node)) shut();
  };
  document.addEventListener("keydown", key);
  document.addEventListener("pointerdown", press);
  return () => {
    document.removeEventListener("keydown", key);
    document.removeEventListener("pointerdown", press);
  };
}, [() => menu.value.open, () => menu.value.at]);

useEffect(() => {
  /* a wider window brings the bar back, and an unseen modal drawer would block the page */
  const size = new ResizeObserver(() => {
    if (drawer.value!.open && !burger.value!.offsetParent) drawer.value!.close();
  });
  size.observe(nav.value!.closest(".uv-mega")!);
  return () => {
    size.disconnect();
    clearTimeout(timer);
  };
});

function onKeyDown(e: KeyboardEvent) {
  const el = e.target as HTMLElement,
    all = tops(),
    n = all.length,
    i = all.indexOf(el),
    last = e.key === "End";
  const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
    step = side && side * (getComputedStyle(e.currentTarget as HTMLElement).direction === "rtl" ? -1 : 1);
  const isMenu = (j: number) => "columns" in items[j];
  if (i >= 0) {
    if (step || e.key === "Home" || last) {
      const to = step ? (i + step + n) % n : last ? n - 1 : 0;
      e.preventDefault();
      all[to].focus();
      if (menu.value.open) {
        if (isMenu(to)) show(to, { pin: true });
        else close();
      }
    } else if (isMenu(i) && (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && menu.value.open && menu.value.at === i))) {
      e.preventDefault();
      show(i, { pin: true, enter: true });
    } else if (e.key === "ArrowUp" && menu.value.open) {
      e.preventDefault();
      close();
    }
    return;
  }
  const list = inPanel(menu.value.at),
    k = list.indexOf(el);
  if (k < 0) return;
  let to: HTMLElement | undefined;
  if (step) {
    e.preventDefault();
    let j = menu.value.at;
    do j = (j + step + n) % n;
    while (!isMenu(j));
    show(j, { pin: true, enter: true });
  } else if (e.key === "ArrowDown") to = list[k + 1] ?? el;
  else if (e.key === "ArrowUp") to = list[k - 1] ?? all[menu.value.at];
  else if (e.key === "Home" || last) to = list.at(last ? -1 : 0);
  /* the panels come after the whole bar in the page, but Tab should treat each as part of its button */
  else if (e.key === "Tab" && e.shiftKey && !k) to = all[menu.value.at];
  else if (e.key === "Tab" && !e.shiftKey && k === list.length - 1) to = all[menu.value.at + 1];
  if (to) {
    e.preventDefault();
    to.focus();
  }
}

const page = (href: string) => (href === current ? "page" : undefined);
const columns = (m: MegaMenu) =>
  m.columns.map((c, i) =>
    h("div", { key: c.title ?? i }, [
      c.title ? h("p", { class: "uv-mega-title" }, [c.title]) : null,
      h("ul", [
        c.links.map((l) =>
          h("li", { key: l.label }, [
            h("a", { class: "uv-mega-link", href: l.href, "aria-current": page(l.href) }, [
              l.icon ? h("i", [h(RichText, { of: l.icon })]) : null,
              h("span", [h("b", [l.label]), l.note ? h("small", [l.note]) : null]),
            ]),
          ]),
        ),
      ]),
    ]),
  );
const buttons = () =>
  actions.map((a) => h("a", { key: a.label, class: "uv-mega-btn", "data-primary": a.primary || undefined, href: a.href }, [a.label]));

const onPointerenter = (m: MegaItem, i: number) => (e: PointerEvent) => {
  if (e.pointerType !== "mouse") return;
  clearTimeout(timer);
  if (!("columns" in m)) close();
  else if (menu.value.open) show(i);
  else timer = window.setTimeout(show, 70, i);
};
const onPointerleave = () => menu.value.open || clearTimeout(timer);
const onPointerenter2 = () => clearTimeout(timer);
const onPointerleave2 = (e: PointerEvent) => {
  clearTimeout(timer);
  if (e.pointerType === "mouse" && menu.value.open && !pinned) timer = window.setTimeout(close, 220);
};
</script>

<template>
  <header class="uv-mega">
    <div class="uv-mega-bar">
      <a class="uv-mega-brand" :href="home"
        ><slot name="brand"><RichText :of="brand" /></slot
      ></a>
      <nav
        ref="nav"
        :aria-label="label"
        @keydown="onKeyDown"
        @pointerenter="onPointerenter2"
        @pointerleave="onPointerleave2"
        @focusout="
          (e) => {
            if ((e.relatedTarget as Element | null) && !(e.currentTarget as HTMLElement).contains(e.relatedTarget as Element)) close();
          }
        "
      >
        <ul>
          <li v-for="(m, i) in items" :key="m.label" @pointerenter="(e) => onPointerenter(m, i)(e)" @pointerleave="onPointerleave">
            <a v-if="'href' in m" class="uv-mega-top" :href="m.href" :aria-current="page(m.href)">{{ m.label }}</a
            ><button
              v-else
              type="button"
              class="uv-mega-top"
              :aria-expanded="menu.open && menu.at === i"
              :aria-controls="`${id}-${i}`"
              @click="(e) => (menu.open && menu.at === i && (pinned || !e.detail) ? close() : show(i, { pin: true }))"
            >
              {{ m.label }}<Chevron />
            </button>
          </li>
        </ul>
        <div
          ref="box"
          class="uv-mega-box"
          :data-open="menu.open || undefined"
          :data-morph="menu.morph || undefined"
          :inert="!menu.open"
          @click="(e) => (e.target as Element).closest('a') && close()"
        >
          <div class="uv-mega-card"></div>
          <div class="uv-mega-clip">
            <template v-for="(m, i) in items" :key="m.label"
              ><div
                v-if="'columns' in m"
                :id="`${id}-${i}`"
                class="uv-mega-panel"
                role="group"
                :aria-label="m.label"
                :data-i="i"
                :data-here="i === menu.at || undefined"
                :data-compact="m.compact || undefined"
                :inert="i !== menu.at"
                :style="{ '--_w': `${m.width ?? m.columns.length * 300}px`, '--_side': Math.sign(i - menu.at) }"
              >
                <div class="uv-mega-cols"><RichText :of="() => columns(m)" /><RichText :of="m.aside" /></div></div
            ></template>
          </div>
        </div>
      </nav>
      <div class="uv-mega-act"><RichText :of="buttons" /></div>
      <button ref="burger" type="button" class="uv-mega-burger" aria-label="Open menu" aria-haspopup="dialog" @click="drawer!.showModal()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg>
      </button>
    </div>
    <dialog
      ref="drawer"
      class="uv-mega-drawer"
      aria-label="Menu"
      @click="(e) => (e.target as Element).closest('a') && (e.currentTarget as HTMLDialogElement).close()"
    >
      <header>
        <a class="uv-mega-brand" :href="home"
          ><slot name="brand"><RichText :of="brand" /></slot></a
        ><button type="button" class="uv-mega-burger" aria-label="Close menu" @click="drawer!.close()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg>
        </button>
      </header>
      <div class="uv-mega-list">
        <template v-for="m in items" :key="m.label"
          ><a v-if="'href' in m" :href="m.href" :aria-current="page(m.href)">{{ m.label }}</a>
          <details v-else>
            <summary>{{ m.label }}<Chevron /></summary>
            <RichText :of="() => columns(m)" /></details
        ></template>
      </div>
      <footer v-if="actions.length"><RichText :of="buttons" /></footer>
    </dialog>
  </header>
</template>
