<script lang="ts">
  import ContextMenu from "./ContextMenu.svelte";
  import "./context-menu.css";

  const colours = { Teal: "#1d8a80", Coral: "#e8694a", Mustard: "#e0a526", Plum: "#7a4a83" };

  let colour = $state<keyof typeof colours>("Teal");
  let locked = $state(false);
  let note = $state("Right-click or long-press the shape");
</script>

<div
  style="display: grid; place-items: center; gap: 24px; padding: 48px; border-radius: 12px; background: #dce4ea; color: #18252e; font: 14px/1.3 'Segoe UI', 'Helvetica Neue', system-ui, sans-serif"
>
  <ContextMenu
    items={[
      { label: "Copy", keys: "⌘C", onSelect: () => (note = "Copied") },
      { label: "Duplicate", keys: "⌘D", onSelect: () => (note = "Duplicated") },
      "-",
      {
        label: "Colour",
        items: (Object.keys(colours) as (keyof typeof colours)[]).map((c) => ({ label: c, checked: c === colour, onSelect: () => (colour = c) })),
      },
      { label: "Lock position", checked: locked, onSelect: () => (locked = !locked) },
      "-",
      { label: "Delete", keys: "⌫", danger: true, disabled: locked, onSelect: () => (note = "Deleted") },
    ]}
  >
    <button
      type="button"
      aria-label="Arch"
      aria-haspopup="menu"
      style="padding: 0; border: 0; background: none; touch-action: manipulation; -webkit-touch-callout: none"
    >
      <svg width="160" height="160" viewBox="0 0 100 100" fill={colours[colour]}>
        <path d="M0 100V50a50 50 0 0 1 100 0v50H72V50a22 22 0 0 0-44 0v50Z" />
      </svg>
    </button>
  </ContextMenu>
  <p role="status" style="margin: 0">{note}</p>
</div>
