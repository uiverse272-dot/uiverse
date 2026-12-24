<script setup lang="ts">
/**
 * Command palette. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CommandPalette :open="open" @open-change="(v) => (open = v)" :groups="[{ name: 'Go to', items: [{ label: 'Invoices', keys: ['G', 'I'], onSelect: go }] }]" />
 *
 * Opens on ⌘K or Ctrl K. Fuzzy matching marks the letters that hit, best first. It is a native
 * modal dialog, so focus stays inside and goes back when it closes.
 */
import { useTemplateRef } from "vue";
import type { Rich } from "./rich";
import type { CommandGroup } from "./types";
import { useEffect } from "./effect";
import Search from "./Search.vue";
import "./command-palette.css";

const {
  groups,
  open,
  onOpenChange,
  placeholder = "Search or jump to…",
  empty,
} = defineProps<{
  groups: CommandGroup[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder?: string;
  /** shown when nothing matches */
  empty?: (query: string) => Rich;
}>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");
useEffect(() => {
  const key = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      onOpenChange(!open);
    }
  };
  addEventListener("keydown", key);
  return () => removeEventListener("keydown", key);
}, [() => open, () => onOpenChange]);
useEffect(() => {
  const el = dialog.value!;
  if (open && !el.open) el.showModal();
  else if (!open && el.open) el.close();
}, [() => open]);
</script>

<template>
  <dialog
    ref="dialog"
    class="uv-cmd"
    aria-label="Command palette"
    @cancel="
      (e) => {
        e.preventDefault();
        onOpenChange(false);
      }
    "
    @close="(e) => !(e.currentTarget as HTMLDialogElement).open && onOpenChange(false)"
    @click="(e) => e.target === (e.currentTarget as HTMLDialogElement) && onOpenChange(false)"
  >
    <Search v-if="open" :groups="groups" :placeholder="placeholder" :empty="empty" :close="() => onOpenChange(false)" />
  </dialog>
</template>
