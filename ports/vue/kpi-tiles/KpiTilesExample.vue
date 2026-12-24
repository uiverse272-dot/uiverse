<script setup lang="ts">
import { computed, ref } from "vue";
import CountPic from "./CountPic.vue";
import GoalPic from "./GoalPic.vue";
import KpiTile from "./KpiTile.vue";
import SplitPic from "./SplitPic.vue";
import TargetPic from "./TargetPic.vue";
import TrendPic from "./TrendPic.vue";
import "./kpi-tiles.css";

const days = ["Monday", "Tuesday", "Wednesday"];

const d = ref(2);
const usual = computed(() => `on a usual ${days[d.value]}`);
const card = computed(() => [0.71, 0.74, 0.79][d.value]);
const sold = computed(() => [164, 188, 231][d.value]);
const wait = computed(() => [96, 148, 122][d.value]);
const left = computed(() => [27, 19, 9][d.value]);
</script>

<template>
  <div
    style="
      max-width: 780px;
      padding: 20px;
      border-radius: 16px;
      background: #16130f;
      color: #f8f0e2;
      font:
        14px/1.35 &quot;Gill Sans&quot;,
        &quot;Trebuchet MS&quot;,
        system-ui,
        sans-serif;
    "
  >
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px">
      <h2 style="margin: 0; font-size: 24px; font-weight: 500">Crumb Lane today</h2>
      <div role="group" aria-label="Day" style="display: flex; padding: 3px; border-radius: 9px; background: #221d17">
        <button
          v-for="(x, i) in days"
          :key="x"
          type="button"
          :aria-pressed="i === d"
          @click="d = i"
          style="height: 34px; padding: 0 13px; border: 0; border-radius: 7px; font: inherit; cursor: pointer"
          :style="{ background: i === d ? '#ffb938' : 'none', color: i === d ? '#221d17' : '#b0a592' }"
        >
          {{ x.slice(0, 3) }}
        </button>
      </div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr)); gap: 10px">
      <KpiTile
        label="Takings"
        prefix="£"
        :value="[1180, 1342, 1586][d]"
        :change="[-4, 3, 18][d]"
        :versus="usual"
        :why="{
          text: 'The school fair order came in at noon.',
          rows: [
            ['Counter', '£1,104'],
            ['Orders', '£482'],
          ],
        }"
        ><TrendPic
          :values="
            [
              [4, 9, 14, 12, 16, 11, 8, 6],
              [5, 11, 15, 13, 17, 14, 9, 8],
              [7, 14, 19, 15, 22, 18, 13, 12],
            ][d]
          " /></KpiTile
      ><KpiTile
        label="Loaves sold"
        :value="sold"
        unit=" of 240"
        :change="[-6, 2, 14][d]"
        :versus="usual"
        :why="{
          text: 'Rye was gone by two o\'clock.',
          rows: [
            ['Sourdough', '118'],
            ['Rye', '64'],
            ['Seeded', '49'],
          ],
        }"
        ><GoalPic :share="sold / 240" /></KpiTile
      ><KpiTile label="How people paid" :value="Math.round(card * 100)" unit="% card" :change="[1, 2, 5][d]" :versus="usual"
        ><SplitPic :parts="[card, (1 - card) * 0.7, (1 - card) * 0.3]" /></KpiTile
      ><KpiTile
        label="Wait at the counter"
        :value="wait"
        unit=" sec"
        lower-is-better
        :change="[-20, 23, 2][d]"
        :versus="usual"
        :why="{
          text: 'Two on the till kept it near target.',
          rows: [
            ['Before ten', '164 s'],
            ['After ten', '88 s'],
          ],
        }"
        ><TargetPic :value="wait" :target="120" :max="180" /></KpiTile
      ><KpiTile label="Left on the shelf" :value="left" lower-is-better :change="[12, -8, -52][d]" :versus="usual"
        ><CountPic :count="left"
      /></KpiTile>
    </div>
  </div>
</template>
