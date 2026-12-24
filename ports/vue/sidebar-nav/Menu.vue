<script setup lang="ts">
import { h, useId } from "vue";
import { RichText } from "./rich";
import type { Option } from "./types";
import Icon from "./Icon.vue";
import "./sidebar-nav.css";

/** A button and its menu. The popover closes itself on Escape or a click outside, and gives the focus back. */
defineOptions({ inheritAttrs: false });
const { title, options, now, label } = defineProps<{ title: string; options: Option[]; now?: boolean; label?: string }>();

const id = useId();
const onKeyDown = (e: KeyboardEvent) => {
  const all = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(".uv-rail-opt")],
    i = all.indexOf(e.target as HTMLElement),
    n = all.length;
  if (e.key === "Tab") return (e.currentTarget as HTMLElement).hidePopover();
  const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  e.stopPropagation();
  all[to].focus();
};

const innerOf = (o: Option) => () => [
  h(RichText, { of: o.icon }),
  h("span", [o.label, o.note ? h("small", [o.note]) : null]),
  o.on ? h(Icon, { d: "m5 12.5 4.5 4.5L19 7.5" }) : null,
];
const sharedOf = (o: Option) => ({ class: "uv-rail-opt", tabindex: -1, onClick: o.pick, "data-on": o.on || undefined });
</script>

<template>
  <div class="uv-rail-cell">
    <button
      type="button"
      class="uv-rail-row"
      :class="$attrs.class"
      :popovertarget="id"
      aria-haspopup="menu"
      :aria-label="label"
      :data-now="now || undefined"
    >
      <slot />
    </button>
    <div
      :id="id"
      popover="auto"
      role="menu"
      :aria-label="title"
      class="uv-rail-menu"
      @keydown="onKeyDown"
      @toggle="
        (e) => {
          if (e.newState === 'open')
            (
              (e.currentTarget as HTMLDivElement).querySelector<HTMLElement>('[data-on]') ??
              (e.currentTarget as HTMLDivElement).querySelector<HTMLElement>('.uv-rail-opt')
            )?.focus();
        }
      "
      @click="(e) => (e.target as Element).closest('.uv-rail-opt') && (e.currentTarget as HTMLDivElement).hidePopover()"
    >
      <p aria-hidden="true">{{ title }}</p>
      <template v-for="o in options" :key="o.href ? o.href : o.label"
        ><a v-if="o.href" v-bind="sharedOf(o)" role="menuitem" :href="o.href" :aria-current="o.on ? 'page' : undefined"
          ><RichText :of="innerOf(o)" /></a
        ><button v-else v-bind="sharedOf(o)" type="button" role="menuitemradio" :aria-checked="o.on"><RichText :of="innerOf(o)" /></button
      ></template>
    </div>
  </div>
</template>
