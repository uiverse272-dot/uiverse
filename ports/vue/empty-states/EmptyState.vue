<script setup lang="ts">
/**
 * Empty states. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <EmptyState :art="ProjectsArt" title="No projects yet" :action="{ label: 'Create project', onClick: create }">A project keeps a plan and its files in one place.</EmptyState>
 *
 * If `onClick` returns a promise the button waits for it, and shows the message if it fails. The six drawings
 * (Projects, Search, Inbox, Offline, Access, Upload) are plain SVG components that also work alone. They drift, and lean toward the pointer
 * inside an EmptyState. Keep the ones you use and delete the rest.
 */
import { computed, h, ref, useSlots, useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import type { EmptyAction } from "./types";
import { left } from "./left";
import { useEffect } from "./effect";
import "./empty-states.css";

const {
  art,
  title,
  action,
  secondary,
  suggestions,
  note,
  level = 2,
} = defineProps<{
  art?: Rich;
  title?: Rich;
  /** what happened and what to do about it */

  action?: EmptyAction;
  secondary?: EmptyAction;
  /** smaller ways out, each with a few words on why */
  suggestions?: { label: string; hint?: string; onClick: () => void }[];
  note?: Rich;
  /** of the heading, to fit your page */
  level?: 1 | 2 | 3 | 4;
}>();
/* what was given as a slot, for the parts drawn in this script */
const slots = useSlots();

const root = useTemplateRef<HTMLDivElement>("root");
const heading = useTemplateRef<HTMLHeadingElement>("heading");
let inside = false as boolean;
const busy = ref("");
const error = ref("");
const Heading = computed(() => `h${level}` as const);

/* the new state may not have the button that had the focus: carry on from its title */
useEffect(() => {
  if (inside && document.activeElement === document.body) heading.value!.focus({ preventScroll: true });
}, [() => slots.title ?? title]);

async function run(a: EmptyAction) {
  if (busy.value) return;
  error.value = "";
  busy.value = a.label;
  try {
    await a.onClick();
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  } finally {
    busy.value = "";
  }
}
function lean(e: PointerEvent) {
  if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = (root.value!.querySelector(".uv-empty-art") ?? root.value!).getBoundingClientRect();
  const by = (distance: number, reach: number) => Math.max(-1, Math.min(1, distance / reach)).toFixed(3);
  root.value!.style.setProperty("--_px", by(e.clientX - box.left - box.width / 2, 260));
  root.value!.style.setProperty("--_py", by(e.clientY - box.top - box.height / 2, 200));
}
function rest() {
  root.value!.style.removeProperty("--_px");
  root.value!.style.removeProperty("--_py");
}
const button = (a: EmptyAction, main?: boolean) =>
  h("button", { type: "button", "data-main": main, "aria-disabled": !!busy.value, onClick: () => run(a) }, [
    busy.value === a.label ? h("i", { "aria-hidden": "true" }) : h(RichText, { of: a.icon }),
    a.label,
  ]);
</script>

<template>
  <div
    class="uv-empty"
    ref="root"
    @focusin="
      () => {
        inside = true;
      }
    "
    @focusout="
      left($event, () => {
        inside = false;
      })
    "
    @pointermove="lean"
    @pointerleave="rest"
  >
    <slot name="art"><RichText :of="art" /></slot
    ><component :is="Heading" ref="heading" :tabindex="-1"
      ><slot name="title"><RichText :of="title" /></slot
    ></component>
    <div v-if="$slots.default" class="uv-empty-body"><slot /></div>
    <ul v-if="suggestions?.length" role="list">
      <li v-for="s in suggestions" :key="s.label">
        <button type="button" @click="s.onClick">{{ s.label }}</button>{{ s.hint }}
      </li>
    </ul>
    <div v-if="action || secondary" class="uv-empty-acts">
      <RichText v-if="action" :of="() => button(action, true)" /><RichText v-if="secondary" :of="() => button(secondary)" />
    </div>
    <p class="uv-empty-error" role="status">{{ error }}</p>
    <div v-if="note || $slots.note" class="uv-empty-note">
      <slot name="note"><RichText :of="note" /></slot>
    </div>
  </div>
</template>
