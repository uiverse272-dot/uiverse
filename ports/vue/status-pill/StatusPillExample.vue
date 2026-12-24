<script setup lang="ts">
import { computed, h, ref } from "vue";
import type { PillActivity } from "./types";
import { useEffect } from "./effect";
import Icon from "./Icon.vue";
import PillButton from "./PillButton.vue";
import PillRoad from "./PillRoad.vue";
import PillWave from "./PillWave.vue";
import StatusPill from "./StatusPill.vue";
import "./status-pill.css";

/* everything here is invented: the caller, the song and the taxi */
const PAUSE = "M4 3h4v14H4zM12 3h4v14h-4z",
  PLAY = "M5 3l12 7-12 7z",
  NO = "M5 3l5 5 5-5 2 2-5 5 5 5-2 2-5-5-5 5-2-2 5-5-5-5z",
  YES = "M4 3c1-1 3-1 4 1l1 3-2 2c1 2 2 3 4 4l2-2 3 1c2 1 2 3 1 4-2 3-6 2-9-1S1 5 4 3z";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const kind = ref("timer");
const open = ref(true);
const left = ref(272);
const running = ref(true);
const talk = ref<number | null>(null);
const at = ref(38);
const playing = ref(true);
const away = ref(12);

useEffect(() => {
  const t = setInterval(() => {
    if (running.value) left.value = Math.max(0, left.value - 1);
    if (playing.value) at.value = (at.value + 1) % 184;
    talk.value = talk.value === null ? talk.value : talk.value + 1;
    away.value = Math.max(0, away.value - 0.25);
  }, 1000);
  return () => clearInterval(t);
}, [running, playing]);

const show = (k: string) => {
  if (k === "timer") {
    left.value = left.value || 272;
    running.value = true;
  }
  if (k === "call") talk.value = null;
  if (k === "taxi") away.value = away.value || 12;
  kind.value = k;
  open.value = true;
};
const time = computed(() => (left.value ? clock(left.value) : "Done"));
const eta = computed(() => (away.value > 1 ? `${Math.round(away.value)} min away` : "It’s outside"));
const activities = computed<Record<string, PillActivity>>(() => ({
  timer: {
    id: "timer",
    label: "Pasta timer",
    small: () => [h("span", "Pasta"), h("span", { class: "uv-pill-num", style: "color: #ffb45c" }, [time.value])],
    big: () => [
      left.value
        ? h(PillButton, { label: running.value ? "Pause" : "Start", color: "#7a4a12", onClick: () => (running.value = !running.value) }, () => [
            h(Icon, { d: running.value ? PAUSE : PLAY }),
          ])
        : null,
      h(PillButton, { label: left.value ? "Cancel timer" : "Clear timer", onClick: () => (kind.value = "none") }, () => [h(Icon, { d: NO })]),
      h("span", { class: "uv-pill-text", style: "text-align: end" }, [
        h("small", "Pasta"),
        h("b", { class: "uv-pill-num", style: "color: #ffb45c; font-size: 34px; line-height: 1" }, [time.value]),
      ]),
    ],
  },
  call: {
    id: "call",
    label: talk.value === null ? "Yara is calling" : "On a call with Yara",
    small: () => [
      h("span", "Yara"),
      h("span", { class: "uv-pill-num", style: "color: #7ddf8a" }, [talk.value === null ? "Calling" : clock(talk.value)]),
    ],
    big: () => [
      h("svg", { width: "54", height: "54", viewBox: "0 0 54 54", style: "flex: none; border-radius: 50%", "aria-hidden": "true" }, [
        h("path", { fill: "#8fd0c4", d: "M0 0h54v54H0z" }),
        h("path", { d: "M8 54c0-14 8-19 19-19s19 5 19 19z", fill: "#e2503a" }),
        h("circle", { cx: "27", cy: "24", r: "12", fill: "#c98a5e" }),
        h("path", { d: "M14 25c-2-14 6-18 13-18s16 4 13 18c-3-7-7-9-13-9s-10 2-13 9z", fill: "#2a1620" }),
      ]),
      h("span", { class: "uv-pill-text" }, [
        h("small", { class: "uv-pill-num" }, [talk.value === null ? "Calling you" : clock(talk.value)]),
        h("b", "Yara"),
      ]),
      h(PillButton, { label: talk.value === null ? "Decline" : "Hang up", color: "#d93a29", onClick: () => (kind.value = "none") }, () => [
        h(Icon, { d: NO }),
      ]),
      talk.value === null
        ? h(
            PillButton,
            {
              label: "Answer",
              color: "#2b8a4b",
              onClick: () => {
                talk.value = 0;
                open.value = false;
              },
            },
            () => [h(Icon, { d: YES })],
          )
        : null,
    ],
  },
  music: {
    id: "music",
    label: "Slow Orange by The Evening Buses",
    small: () => [
      h("span", { style: "width: 20px; height: 20px; border-radius: 5px; background: #ff8a5c" }),
      h(PillWave, { playing: playing.value }),
    ],
    big: () => [
      h("div", { class: "uv-pill-row" }, [
        h("svg", { width: "54", height: "54", viewBox: "0 0 54 54", style: "flex: none; border-radius: 12px", "aria-hidden": "true" }, [
          h("path", { fill: "#ff8a5c", d: "M0 0h54v54H0z" }),
          h("circle", { cx: "27", cy: "27", r: "17", fill: "#ffe2b0" }),
          h("path", { d: "M10 27a17 17 0 0 1 34 0z", fill: "#5c2548" }),
        ]),
        h("span", { class: "uv-pill-text" }, [h("b", "Slow Orange"), h("small", "The Evening Buses")]),
        h(PillWave, { playing: playing.value }),
      ]),
      h("div", { class: "uv-pill-row" }, [
        h("span", { class: "uv-pill-num" }, [clock(at.value)]),
        h("input", {
          type: "range",
          min: 0,
          max: 184,
          value: at.value,
          onInput: (e: Event) => (at.value = Number((e.target as HTMLInputElement).value)),
          "aria-label": "Position in song",
          "aria-valuetext": clock(at.value),
        }),
        h(PillButton, { label: playing.value ? "Pause" : "Play", onClick: () => (playing.value = !playing.value) }, () => [
          h(Icon, { d: playing.value ? PAUSE : PLAY }),
        ]),
      ]),
    ],
  },
  taxi: {
    id: "taxi",
    label: "Taxi on its way",
    small: () => [h("span", "Taxi"), h("span", { style: "color: #ffd257" }, [eta.value])],
    big: () => [
      h("span", { class: "uv-pill-text" }, [h("small", "White car, plate 4182"), h("b", [eta.value])]),
      h(PillRoad, { progress: 1 - away.value / 12, label: "Taxi’s way to you" }, () => [
        h("svg", { viewBox: "0 0 50 24" }, [
          h("path", { d: "M3 18v-6l8-2 6-7h16l7 8 7 2v5z", fill: "#ffd257" }),
          h("path", { d: "M19 5h6v5H15zM27 5h5l5 5H27z", fill: "#0d0a0f" }),
          h("path", { d: "M8 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0ZM32 18a5 5 0 1 0 10 0 5 5 0 0 0-10 0Z", fill: "#fff" }),
          h("path", { d: "M11 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM35 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z", fill: "#0d0a0f" }),
        ]),
      ]),
    ],
  },
}));
</script>

<template>
  <div
    style="
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 340px;
      padding: 22px 12px;
      border-radius: 20px;
      background: #f0a36b;
      color: #2a1620;
      font:
        600 15px/1.25 &quot;Avenir Next&quot;,
        &quot;Segoe UI&quot;,
        system-ui,
        sans-serif;
    "
  >
    <StatusPill :activity="activities[kind] ?? null" :open="open" @open-change="(next) => (open = next)" />
    <div role="group" aria-label="Show" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 8px">
      <button
        v-for="k in ['timer', 'call', 'music', 'taxi', 'none']"
        :key="k"
        type="button"
        :aria-pressed="k === kind"
        @click="show(k)"
        style="min-height: 44px; padding: 0 18px; border: 0; border-radius: 99px; font: inherit; text-transform: capitalize; cursor: pointer"
        :style="{ background: k === kind ? '#2a1620' : '#fff6ea', color: k === kind ? '#fff6ea' : '#2a1620' }"
      >
        {{ k === "none" ? "Nothing" : k }}
      </button>
    </div>
  </div>
</template>
