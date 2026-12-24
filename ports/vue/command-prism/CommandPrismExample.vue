<script setup lang="ts">
import { ref } from "vue";
import { type PrismCommand } from "./command-prism";
import PrismBar from "./PrismBar.vue";
import "./command-prism.css";

const commands: PrismCommand[] = [
  {
    label: "Turn into checklist",
    run: (s) =>
      s
        .split(/[.\n]+/)
        .map((x) => x.replace(/^\s*☐/, "").trim())
        .filter(Boolean)
        .map((x) => `☐ ${x}`)
        .join("\n"),
  },
  { label: "Count words", run: (s) => ({ say: `${s.split(/[\s☐]+/).filter(Boolean).length} words` }) },
  { label: "Uppercase", run: (s) => s.toUpperCase() },
  /* stands in for a call to your model */
  {
    label: "Shorten",
    run: (s) =>
      new Promise((done) =>
        setTimeout(
          () =>
            done(
              s
                .split(/(?<=[.\n])/)
                .slice(0, 1)
                .join("")
                .trim(),
            ),
          900,
        ),
      ),
  },
];

const text = ref("Shape the story. Sketch the opening. Record the first take.");
</script>

<template>
  <div
    style="
      display: grid;
      place-items: center;
      min-height: 560px;
      padding: 40px 12px;
      overflow: hidden;
      border-radius: 24px;
      background:
        radial-gradient(ellipse at 25% 80%, #6435b6, transparent 55%), radial-gradient(ellipse at 80% 10%, #196187, transparent 60%), #171129;
    "
  >
    <PrismBar
      :text="text"
      @text-change="(next) => (text = next)"
      :commands="commands"
      @ask="
        async () => {
          throw new Error('No model is connected in this example.');
        }
      "
    />
  </div>
</template>
