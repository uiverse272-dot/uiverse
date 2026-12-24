<script setup lang="ts">
import { shallowRef } from "vue";
import SortGrip from "./SortGrip.vue";
import SortableList from "./SortableList.vue";
import "./sortable-list.css";

const songs = [
  { title: "Slow Harbour", artist: "Neon Kites", secs: 254, color: "#f28f79" },
  { title: "Paper Lanterns", artist: "Ama Reyes", secs: 198, color: "#ffcf8f" },
  { title: "Run the Tide", artist: "Low Season", secs: 221, color: "#7fb5b0" },
  { title: "Copper Sun", artist: "The Ferrymen", secs: 305, color: "#e8674f" },
  { title: "Glass Elevator", artist: "Mira Volk", secs: 187, color: "#b896d8" },
];
const time = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const set = shallowRef(songs);
const past = shallowRef<(typeof songs)[]>([]);
</script>

<template>
  <div
    style="
      --uv-accent: #ffb27a;
      max-width: 560px;
      padding: 22px;
      border-radius: 16px;
      background: radial-gradient(90% 70% at 80% 0, #5b1d33, transparent), #2c0f18;
      color: #ffeadc;
      font:
        15px/1.3 &quot;Futura&quot;,
        &quot;Century Gothic&quot;,
        &quot;Trebuchet MS&quot;,
        system-ui,
        sans-serif;
    "
  >
    <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 14px">
      <h2 style="margin: 0; font-size: 28px; font-weight: 500">Saturday set</h2>
      <button
        type="button"
        :disabled="!past.length"
        @click="
          () => {
            set = past[past.length - 1];
            past = past.slice(0, -1);
          }
        "
        style="border: 0; background: none; color: inherit; font: inherit; text-decoration: underline"
        :style="{ opacity: past.length ? 1 : 0.4 }"
      >
        Undo
      </button>
    </div>
    <SortableList
      label="Saturday set"
      :items="set"
      @change="
        (next) => {
          past = [...past, set];
          set = next;
        }
      "
      :get-id="(s) => s.title"
      :get-name="(s) => s.title"
      ><template #default="{ item, index, handle }"
        ><div
          style="
            display: grid;
            grid-template-columns: 44px minmax(0, 1fr) auto 40px;
            gap: 12px;
            align-items: center;
            height: 60px;
            padding: 0 6px 0 12px;
            border-radius: 10px;
            background: #3e1824;
          "
        >
          <span
            aria-hidden="true"
            style="display: grid; place-items: center; height: 44px; border-radius: 6px; color: #2c0f18; font-size: 18px"
            :style="{ background: item.color }"
            >{{ index + 1 }}</span><span
            ><b style="display: block; font-weight: 500">{{ item.title }}</b
            ><span style="color: #cf9f9d; font-size: 14px">{{ item.artist }}</span></span
          ><span style="color: #cf9f9d; font-size: 14px">{{ time(item.secs) }}</span
          ><SortGrip v-bind="handle" /></div></template
    ></SortableList>
  </div>
</template>
