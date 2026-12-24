<script setup lang="ts">
import { h } from "vue";
import Accordion from "./Accordion.vue";
import BrewTimer from "./BrewTimer.vue";
import "./accordion-set.css";

const sizes = [
  ["250 g", "about 14 cups", "$14"],
  ["500 g", "about 28 cups", "$26"],
  ["1 kg", "about 55 cups", "$48"],
];

const items = [
  {
    title: "How to brew",
    content: () => ["18 g of coffee, 290 g of water just off the boil. Pour in three goes and stop when the timer does.", h(BrewTimer)],
  },
  {
    title: "Where it's from",
    content:
      "Forty small farms around one washing station, 1,900 metres up. Picked by hand from October to December, then dried on raised beds for three weeks.",
  },
  {
    title: "Sizes and prices",
    content: () =>
      h("table", { style: "width: 100%" }, [
        h("tbody", [
          sizes.map((r) =>
            h("tr", { key: r[0] }, [r.map((c, i) => h("td", { key: c, style: { padding: "6px 0", textAlign: i === 2 ? "end" : "start" } }, [c]))]),
          ),
        ]),
      ]),
  },
  { title: "Keep it fresh", content: "Leave it in the bag, press the air out and keep it in a cupboard. Please don't put it in the fridge." },
];
</script>

<template>
  <div
    style="
      --uv-accent: #b0451c;
      max-width: 520px;
      padding: 24px 28px;
      border-radius: 4px;
      background: #f6eddc;
      color: #2b1a10;
      font:
        16px/1.45 &quot;Rockwell&quot;,
        &quot;Roboto Slab&quot;,
        Georgia,
        serif;
    "
  >
    <h2 style="margin: 0; font-size: 28px; font-weight: 700; line-height: 1.05">Dune No. 4</h2>
    <p style="margin: 6px 0 14px; color: #755c48">Dark roast. Date, cocoa, a little smoke.</p>
    <Accordion single :default-open="0" :items="items" />
  </div>
</template>
