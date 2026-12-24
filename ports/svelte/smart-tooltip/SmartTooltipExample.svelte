<script lang="ts">
  import { toCss } from "./style";
  import Icon from "./Icon.svelte";
  import Popover from "./Popover.svelte";
  import Tooltip from "./Tooltip.svelte";
  import "./smart-tooltip.css";

  const tool = {
    display: "grid",
    placeItems: "center",
    width: "40px",
    height: "40px",
    padding: 0,
    border: 0,
    borderRadius: "9px",
    background: "none",
    color: "inherit",
    cursor: "pointer",
  } as const;

  let grid = $state(true);
</script>

<div
  style="display: grid; place-items: center; min-height: 260px; padding: 24px; border-radius: 16px; background: #dcd6f0; background-size: 40px 40px; color: #251a45; font: 14px/1.42 'Gill Sans', 'Avenir Next', system-ui, sans-serif"
  style:background-image={grid
    ? "linear-gradient(#bfb5de66 1px, transparent 1px), linear-gradient(90deg, #bfb5de66 1px, transparent 1px)"
    : undefined}
>
  <div role="toolbar" aria-label="Editing" style="display: flex; gap: 4px; padding: 6px; border-radius: 14px; background: #faf8ff">
    <Tooltip text="Undo" keys="⌘Z">
      <button type="button" style={toCss(tool)} aria-label="Undo"><Icon d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" /></button>
    </Tooltip><Tooltip text="Comment" keys="C">
      <button type="button" style={toCss(tool)} aria-label="Comment"><Icon d="M4 5h16v11H11l-5 4v-4H4Z" /></button>
    </Tooltip><Tooltip text="Export as PNG or SVG" keys="⌘E">
      <button type="button" style={toCss(tool)} aria-label="Export"><Icon d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></button>
    </Tooltip><Popover label="View options">
      <label style="display: flex; gap: 10px">
        <input type="checkbox" checked={grid} onchange={(e) => (grid = e.currentTarget.checked)} /> Show grid
      </label>{#snippet trigger()}<button type="button" style={toCss(tool)} aria-label="View options">
          <Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0" />
        </button>{/snippet}
    </Popover>
  </div>
</div>
