<script lang="ts">
  import { bind } from "./rich";
  import type { Command } from "./types";
  import CommandPalette from "./CommandPalette.svelte";
  import Glyph from "./Glyph.svelte";
  import "./command-palette.css";

  let open = $state(false);
  let did = $state("Press ⌘K or Ctrl K anywhere");
  const item = (label: string, d: string, keys?: string[]): Command => ({
    label,
    keys,
    icon: bind(icon, d),
    onSelect: () => (did = `Opened ${label}`),
  });
  const person = (label: string, note: string): Command => ({
    label,
    note,
    icon: label
      .split(" ")
      .map((w) => w[0])
      .join(""),
    onSelect: () => (did = `Opened ${label}`),
  });
</script>

{#snippet icon(d: string)}<Glyph {d} />{/snippet}

<div
  style="display: grid; place-items: center; align-content: center; gap: 14px; min-height: 300px; border-radius: 16px; background: #ececf0; color: #16161a; font: 14px/1.4 system-ui, sans-serif"
>
  <button
    type="button"
    onclick={() => (open = true)}
    style="padding: 12px 18px; border: 0; border-radius: 12px; background: #fff; color: inherit; font: inherit; font-weight: 500; cursor: pointer"
  >
    Open the palette
  </button><span role="status">{did}</span><CommandPalette
    {open}
    onOpenChange={(next) => (open = next)}
    groups={[
      {
        name: "Suggestions",
        items: [item("Create invoice", "M12 5v14M5 12h14", ["⌘", "I"]), item("Export this view as CSV", "M12 4v11M7 10l5 5 5-5M5 20h14", ["⌘", "E"])],
      },
      {
        name: "Go to",
        items: [
          item("Dashboard", "M4 11 12 4l8 7v9h-5v-6H9v6H4z", ["G", "D"]),
          item("Invoices", "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5", ["G", "I"]),
          item("Reports", "M4 20V10M10 20V4M16 20v-7M22 20H2", ["G", "R"]),
        ],
      },
      { name: "People", items: [person("Leila Haddad", "Finance"), person("Omar Saleh", "Engineering"), person("Ines Duarte", "Design")] },
    ]}
  />
</div>
