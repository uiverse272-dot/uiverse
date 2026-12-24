<script setup lang="ts">
import { ref } from "vue";
import Icon from "./Icon.vue";
import Popover from "./Popover.vue";
import Tooltip from "./Tooltip.vue";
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

const grid = ref(true);
</script>

<template>
  <div
    style="
      display: grid;
      place-items: center;
      min-height: 260px;
      padding: 24px;
      border-radius: 16px;
      background: #dcd6f0;
      background-size: 40px 40px;
      color: #251a45;
      font:
        14px/1.42 &quot;Gill Sans&quot;,
        &quot;Avenir Next&quot;,
        system-ui,
        sans-serif;
    "
    :style="{
      backgroundImage: grid ? 'linear-gradient(#bfb5de66 1px, transparent 1px), linear-gradient(90deg, #bfb5de66 1px, transparent 1px)' : undefined,
    }"
  >
    <div role="toolbar" aria-label="Editing" style="display: flex; gap: 4px; padding: 6px; border-radius: 14px; background: #faf8ff">
      <Tooltip text="Undo" keys="⌘Z"
        ><button type="button" :style="tool" aria-label="Undo"><Icon d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3" /></button></Tooltip
      ><Tooltip text="Comment" keys="C"
        ><button type="button" :style="tool" aria-label="Comment"><Icon d="M4 5h16v11H11l-5 4v-4H4Z" /></button></Tooltip
      ><Tooltip text="Export as PNG or SVG" keys="⌘E"
        ><button type="button" :style="tool" aria-label="Export"><Icon d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></button></Tooltip
      ><Popover label="View options"
        ><label style="display: flex; gap: 10px"
          ><input type="checkbox" :checked="grid" @change="(e) => (grid = (e.target as HTMLInputElement).checked)" /> Show grid</label
        ><template #trigger
          ><button type="button" :style="tool" aria-label="View options">
            <Icon d="M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0" /></button></template
      ></Popover>
    </div>
  </div>
</template>
