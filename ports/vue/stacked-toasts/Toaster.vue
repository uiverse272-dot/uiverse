<script setup lang="ts">
/**
 * Stacked toasts. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Toaster />                                  once, near the root of your app
 *   toast("Payment received", { text: "From Najd Studio", kind: "success" })     from anywhere
 *
 * New ones push the old back into a deck; hover or focus fans it out and stops the clock. `action`
 * adds a button, such as Undo.
 */
import { computed, ref, shallowRef, useTemplateRef } from "vue";
import { list, NONE, subscribe } from "./stacked-toasts";
import { useEffect } from "./effect";
import Item from "./Item.vue";
import "./stacked-toasts.css";

const { label = "Notifications" } = defineProps<{ label?: string }>();

const toasts = shallowRef(NONE);
useEffect(() => {
  const read = () => (toasts.value = list);
  read();
  return subscribe(read);
});
const open = ref(false);
const ol = useTemplateRef<HTMLOListElement>("ol");
const live = computed(() => toasts.value.filter((t) => !t.out));

/* where each one goes when the deck fans out depends on how tall the ones below it are */
useEffect(() => {
  let y = 0;
  for (const li of ol.value!.querySelectorAll<HTMLElement>("li:not([data-out])")) {
    li.style.setProperty("--y", String(y));
    y += li.offsetHeight + 10;
  }
  ol.value!.style.setProperty("--all", `${y}px`);
}, [toasts]);

/* a toast that goes away under the pointer or with the focus sends no "left" event: look for ourselves, or the clock stays stopped */
useEffect(() => {
  if (!open.value) return;
  const check = () => {
    const el = ol.value;
    if (el && !el.contains(document.activeElement) && !(el.matches(":hover") && matchMedia("(hover: hover)").matches)) open.value = false;
  };
  const timer = setTimeout(check, 150);
  document.addEventListener("pointermove", check);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("pointermove", check);
  };
}, [open, toasts]);
</script>

<template>
  <ol
    ref="ol"
    class="uv-toasts"
    role="status"
    :aria-label="label"
    :data-open="(open && live.length > 0) || undefined"
    @pointerenter="open = true"
    @pointerleave="open = false"
    @focusin="open = true"
    @focusout="
      (e) =>
        !(e.currentTarget as HTMLOListElement).contains(e.relatedTarget as Element | null) &&
        (open = (e.currentTarget as HTMLOListElement).matches(':hover'))
    "
  >
    <Item v-for="t in toasts" :key="t.id" :toast="t" :index="Math.max(0, live.indexOf(t))" :still="open" />
  </ol>
</template>
