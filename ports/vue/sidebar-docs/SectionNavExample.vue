<script setup lang="ts">
import { px } from "./style";
import SectionNav from "./SectionNav.vue";
import "./sidebar-docs.css";

const PAGE = [
  {
    id: "before",
    label: "Before you start",
    body: [
      "Work somewhere warm, with the clay at room temperature. Cold clay cracks at the rim, and no amount of water puts that right afterwards.",
      "You need about 500 g for a mug. Wedge it thirty times, until a cut through the middle shows no air.",
    ],
  },
  {
    id: "centre",
    label: "Centring",
    body: [
      "Throw the ball down hard, as near the middle of the wheel as you can. Wet your hands, brace your elbows on your thighs, and lean in slowly. The clay should push back evenly.",
      "If it wobbles, stop pushing. Wait one full turn, then lean in again.",
    ],
  },
  {
    id: "cone",
    label: "Coning up and down",
    sub: true,
    body: [
      "Squeeze from the base and let the clay rise into a cone, then press the top back down with the heel of your hand. Do it three times. It lines the clay up and saves you trouble later.",
    ],
  },
  {
    id: "open",
    label: "Opening",
    body: [
      "Press both thumbs into the centre until they are a finger's width from the wheel. Check with a needle: 6 mm is right for a mug, a little more if you mean to trim a foot.",
      "Pull the base out flat, then run a finger across it twice to press it together.",
    ],
  },
  {
    id: "walls",
    label: "Pulling the walls",
    body: [
      "Slow the wheel down. One hand inside, one outside, knuckles level. Lift at the speed the wheel turns, and don't stop halfway.",
      "Three pulls are enough. The wall should be the same thickness from bottom to top.",
    ],
  },
  {
    id: "handle",
    label: "The handle",
    body: ["Wait a day. Score both parts, add slip, and press until a little squeezes out. Then dry the whole mug slowly, under a loose bag."],
  },
];
</script>

<template>
  <div
    style="
      background: #fdfaf5;
      color: #292524;
      font:
        18px/1.65 &quot;Iowan Old Style&quot;,
        Palatino,
        Georgia,
        serif;
    "
  >
    <div style="display: flex; flex-wrap: wrap; gap: 32px 72px; max-width: 980px; margin: 0 auto; padding: 48px 24px">
      <div style="flex: 0 0 200px"><SectionNav :items="PAGE" /></div>
      <article style="flex: 1 1 280px; min-width: 0">
        <h1 style="margin: 0 0 32px; font-size: 44px; font-weight: 700; line-height: 1.05; letter-spacing: -0.02em">Throw your first mug</h1>
        <section v-for="s in PAGE" :key="s.id" :id="s.id" style="padding-bottom: 40px; scroll-margin-top: 32px">
          <h2 style="margin: 0 0 10px; font-weight: 700; line-height: 1.2" :style="{ fontSize: px(s.sub ? 20 : 26) }">{{ s.label }}</h2>
          <p v-for="p in s.body" :key="p" style="margin: 0 0 16px">{{ p }}</p>
        </section>
      </article>
    </div>
  </div>
</template>
