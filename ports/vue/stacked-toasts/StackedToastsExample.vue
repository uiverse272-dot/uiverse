<script setup lang="ts">
import { ref } from "vue";
import { toast } from "./stacked-toasts";
import type { Options } from "./types";
import Toaster from "./Toaster.vue";
import "./stacked-toasts.css";

const samples: [string, Options][] = [
  ["Payment received", { text: "SAR 4,200 from Najd Studio", kind: "success" }],
  ["Deploy finished", { text: "The new version went live in 48s" }],
  ["Storage almost full", { text: "You've used 92% of 50 GB", kind: "warning" }],
  ["Message archived", { action: { label: "Undo", onClick: () => toast("Message restored", { kind: "success" }) } }],
];

const n = ref(0);
</script>

<template>
  <div style="display: grid; place-items: center; min-height: 320px; border-radius: 16px; background: #f3f4f6">
    <button
      type="button"
      @click="
        () => {
          toast(...samples[n % samples.length]);
          n = n + 1;
        }
      "
      style="
        height: 40px;
        padding: 0 16px;
        border: 1px solid #d1d5db;
        border-radius: 10px;
        background: #fff;
        color: #111827;
        font:
          600 13px ui-sans-serif,
          system-ui,
          sans-serif;
        cursor: pointer;
      "
    >
      Show a notification</button
    ><Toaster />
  </div>
</template>
