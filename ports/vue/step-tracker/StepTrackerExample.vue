<script setup lang="ts">
import { computed, ref } from "vue";
import DotSteps from "./DotSteps.vue";
import Steps from "./Steps.vue";
import Timeline from "./Timeline.vue";
import "./step-tracker.css";

const pages = [
  ["Basket", "Check your basket", "Two lamps and a spare bulb. Free returns for 30 days."],
  ["Address", "Where should it go?", "We deliver on weekdays, between 8 am and 6 pm."],
  ["Payment", "Choose how to pay", "Nothing is charged until we pack your order."],
  ["Done", "Order placed", "We sent a receipt. The timeline shows where it is."],
];

const at = ref(1);
const last = computed(() => at.value === pages.length - 1);
const button = {
  height: "40px",
  padding: "0 18px",
  border: 0,
  borderRadius: "20px",
  background: "#0b7a70",
  color: "#fff",
  font: "inherit",
  fontWeight: 700,
  cursor: "pointer",
} as const;
</script>

<template>
  <div
    style="
      display: grid;
      gap: 24px;
      max-width: 720px;
      padding: 26px;
      border-radius: 18px;
      background: #fbfefd;
      color: #0f2f2e;
      font:
        14px/1.4 Verdana,
        system-ui,
        sans-serif;
    "
  >
    <Steps label="Checkout" :steps="pages.map((p) => p[0])" :at="at" @change="(next) => (at = next)" />
    <div style="display: flex; flex-wrap: wrap; gap: 32px">
      <div style="flex: 1 1 260px">
        <h2 style="margin: 0; font-size: 20px; font-weight: 700">{{ pages[at][1] }}</h2>
        <p style="margin: 6px 0 18px">{{ pages[at][2] }}</p>
        <button type="button" :style="button" @click="at = last ? 0 : at + 1">{{ last ? "Start over" : "Next" }}</button>
        <div style="margin-top: 22px"><DotSteps :steps="pages.length" :at="at" @change="(next) => (at = next)" /></div>
      </div>
      <Timeline
        label="Delivery"
        :at="2"
        :events="[
          { title: 'Order received', note: '9:12 am' },
          { title: 'Packed', note: '11:40 am' },
          { title: 'On the van', note: '2:05 pm' },
          { title: 'At your door', note: '3:30 pm' },
        ]"
      />
    </div>
  </div>
</template>
