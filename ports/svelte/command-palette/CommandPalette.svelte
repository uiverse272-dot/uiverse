<script lang="ts">
  /**
   * Command palette. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <CommandPalette {open} onOpenChange={(v) => (open = v)} groups={[{ name: "Go to", items: [{ label: "Invoices", keys: ["G", "I"], onSelect: go }] }]} />
   *
   * Opens on ⌘K or Ctrl K. Fuzzy matching marks the letters that hit, best first. It is a native
   * modal dialog, so focus stays inside and goes back when it closes.
   */
  import type { Rich } from "./rich";
  import type { CommandGroup } from "./types";
  import Search from "./Search.svelte";
  import "./command-palette.css";

  let {
    groups,
    open,
    onOpenChange,
    placeholder = "Search or jump to…",
    empty,
  }: {
    groups: CommandGroup[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    placeholder?: string;
    /** shown when nothing matches */
    empty?: (query: string) => Rich;
  } = $props();

  let dialog = $state<HTMLDialogElement>();
  $effect(() => {
    void [open, onOpenChange];
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  $effect(() => {
    const el = dialog!;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  });
</script>

<dialog
  bind:this={dialog}
  class="uv-cmd"
  aria-label="Command palette"
  oncancel={(e) => {
    e.preventDefault();
    onOpenChange(false);
  }}
  onclose={(e) => !e.currentTarget.open && onOpenChange(false)}
  onclick={(e) => e.target === e.currentTarget && onOpenChange(false)}
>
  {#if open}<Search {groups} {placeholder} {empty} close={() => onOpenChange(false)} />{/if}
</dialog>
