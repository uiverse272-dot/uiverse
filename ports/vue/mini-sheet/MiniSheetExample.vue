<script setup lang="ts">
import { shallowRef } from "vue";
import { type Sheet } from "./mini-sheet";
import MiniSheet from "./MiniSheet.vue";
import "./mini-sheet.css";

/* a made-up budget */
const party: Sheet = {
  cells: {
    A1: "Item",
    B1: "How many",
    C1: "Each",
    D1: "Total",
    E1: "Who",
    A2: "Trestle tables",
    B2: "8",
    C2: "12.5",
    D2: "=B2*C2",
    E2: "Ruth",
    A3: "Bunting (m)",
    B3: "60",
    C3: "0.8",
    D3: "=B3*C3",
    E3: "Idris",
    A4: "Lemonade",
    B4: "45",
    C4: "1.2",
    D4: "=B4*C4",
    E4: "Ruth",
    A5: "Paper plates",
    B5: "120",
    C5: "0.15",
    D5: "=B5*C5",
    E5: "Vik",
    A6: "Brass band",
    B6: "1",
    C6: "180",
    D6: "=B6*C6",
    E6: "Ana",
    A8: "All of it",
    D8: "=SUM(D2:D6)",
    A9: "Neighbours",
    B9: "64",
    A10: "Each pays",
    D10: "=ROUND(D8/B9,2)",
  },
  bold: ["A1", "B1", "C1", "D1", "E1", "A8", "D8", "A10", "D10"],
};

const sheet = shallowRef(party);
</script>

<template>
  <div style="padding: 14px; border-radius: 10px; background: #0f3d2e; font-family: &quot;Courier New&quot;, Courier, monospace">
    <MiniSheet
      title="Street party"
      hint="Try =AVG(B2:B6) in an empty cell"
      start="D8"
      file-name="street-party.csv"
      :value="sheet"
      @change="(next) => (sheet = next)"
    />
  </div>
</template>
