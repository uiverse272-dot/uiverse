<script setup lang="ts">
import { ref } from "vue";
import AsyncButton from "./AsyncButton.vue";
import Button from "./Button.vue";
import ButtonGroup from "./ButtonGroup.vue";
import HoldButton from "./HoldButton.vue";
import SplitButton from "./SplitButton.vue";
import "./button-kit.css";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const view = ref("Day");
const deleted = ref(false);
const row = { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" } as const;
</script>

<template>
  <div
    style="
      display: grid;
      gap: 18px;
      padding: 28px;
      max-width: 700px;
      border-radius: 20px;
      background: #fbfcf9;
      color: #16211b;
      font:
        14px/1.4 &quot;Avenir Next&quot;,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <div :style="row">
      <Button>Publish</Button><Button variant="tint">Save draft</Button><Button variant="outline">Preview</Button
      ><Button variant="ghost">Cancel</Button><Button variant="link">Learn more</Button>
    </div>
    <div :style="row">
      <Button size="sm">Small</Button><Button>Medium</Button><Button size="lg">Large</Button
      ><Button variant="outline" icon aria-label="Add"
        ><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg></Button
      ><Button disabled>Disabled</Button>
    </div>
    <div :style="row">
      <AsyncButton @action="wait(1400)" pending="Deploying" done="Live">Deploy</AsyncButton
      ><HoldButton @confirm="deleted = !deleted">{{ deleted ? "Hold to restore" : "Hold to delete" }}</HoldButton>
    </div>
    <div :style="row">
      <SplitButton :options="['Merge', 'Squash and merge', 'Rebase and merge']" label="Merge options" /><ButtonGroup
        label="View"
        :options="['Day', 'Week', 'Month']"
        :value="view"
        @change="(next) => (view = next)"
      />
    </div>
  </div>
</template>
