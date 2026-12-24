<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { useEffect } from "./effect";
import Button from "./Button.vue";
import "./button-kit.css";

/** A main action with its alternatives behind an arrow. Picking one makes it the main action. */
const { options, label = "More options", onRun } = defineProps<{ options: string[]; label?: string; onRun?: (option: string) => void }>();
/* focuses when it appears, as autofocus does on a page's first load */
const vAutofocus = {
  mounted: (el: HTMLElement, { value = true }) => {
    if (value !== false) el.focus();
  },
};

const main = ref(options[0]);
const open = ref(false);
const root = useTemplateRef<HTMLDivElement>("root");

useEffect(() => {
  if (!open.value) return;
  const away = (e: PointerEvent) => {
    if (!root.value?.contains(e.target as Node)) open.value = false;
  };
  document.addEventListener("pointerdown", away);
  return () => document.removeEventListener("pointerdown", away);
}, [open]);

const close = () => {
  open.value = false;
  root.value?.querySelector<HTMLButtonElement>("[aria-haspopup]")?.focus();
};

const onKeydown = (e: KeyboardEvent) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const all = [...(e.currentTarget as HTMLDivElement).querySelectorAll("button")];
  const i = all.indexOf(document.activeElement as HTMLButtonElement);
  all[(i + step + all.length) % all.length].focus();
};
</script>

<template>
  <div class="uv-btn-split" ref="root" @keydown="(e) => e.key === 'Escape' && open && close()">
    <Button @click="onRun?.(main)">{{ main }}</Button
    ><Button icon :aria-label="label" aria-haspopup="menu" :aria-expanded="open" @click="open = !open"
      ><svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></svg
    ></Button>
    <div v-if="open" class="uv-btn-menu" role="menu" @keydown="onKeydown">
      <button
        v-for="(o, i) in options"
        :key="o"
        type="button"
        role="menuitem"
        v-autofocus="!!(i === 0)"
        @click="
          () => {
            main = o;
            close();
          }
        "
      >
        {{ o }}
      </button>
    </div>
  </div>
</template>
