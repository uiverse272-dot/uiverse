<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef } from "vue";
import { type VoiceOrbState } from "./voice-orb";
import VoiceOrb from "./VoiceOrb.vue";
import "./voice-orb.css";

/* a made-up conversation, so the demo needs no microphone and no server */
const TALKS = [
  ["What's left today?", "Two things. The dentist at three, then dinner at Mona's. Leave by half six and you'll miss the traffic."],
  ["Do I need a coat?", "Not until later. It drops to nine degrees after dark, so take the light one."],
  ["Move the dentist to Thursday", "Done. Thursday at ten was free, and I've let them know."],
];
const NAMES: Record<VoiceOrbState, string> = { idle: "Ready", listen: "Listening", think: "Thinking", speak: "Speaking" };

const state = ref<VoiceOrbState>("idle");
const line = shallowRef({ text: "Tap the orb and ask about your day.", shown: 99, you: false });
const loud = { current: 0 };
let run = 0;
let turn = 0;
onBeforeUnmount(() => {
  run++;
});

async function start() {
  const id = ++run,
    wait = (ms: number) => new Promise<boolean>((done) => setTimeout(() => done(id === run), ms));
  const [ask, reply] = TALKS[turn++ % TALKS.length];
  const say = async (text: string, you: boolean) => {
    for (const [i, word] of text.split(" ").entries()) {
      line.value = { text, shown: i + 1, you };
      loud.current = 0.45 + Math.random() * 0.55;
      if (!(await wait(90 + word.length * 26))) return false;
      const pause = /[.,?]$/.test(word);
      loud.current = pause ? 0.05 : 0.3;
      if (pause && !(await wait(200))) return false;
    }
    loud.current = 0;
    return true;
  };
  state.value = "listen";
  line.value = { text: "", shown: 0, you: true };
  if (!(await wait(700)) || !(await say(ask, true)) || !(await wait(500))) return;
  state.value = "think";
  if (!(await wait(1500))) return;
  state.value = "speak";
  if (!(await say(reply, false)) || !(await wait(900))) return;
  state.value = "idle";
}
function end() {
  if (state.value === "idle") return;
  run++;
  loud.current = 0;
  state.value = "idle";
  line.value = { text: "Tap the orb when you need me.", shown: 99, you: false };
}
</script>

<template>
  <div class="uv-orb-demo">
    <button type="button" class="uv-orb-hit" aria-label="Talk to Otto" @click="start"><VoiceOrb :state="state" :level="loud" :size="340" /></button>
    <p :data-you="line.you || undefined" aria-hidden="true">
      <i v-for="(w, i) in line.text.split(' ')" :key="line.text + i" :data-in="i < line.shown || undefined">{{ w }}{{ " " }}</i>
    </p>
    <span class="uv-orb-sr" aria-live="polite">{{ line.text }}</span>
    <div>
      <span>{{ NAMES[state] }}</span
      ><button type="button" @click="start">{{ state === "idle" ? "Talk" : state === "listen" ? "Start over" : "Interrupt" }}</button
      ><button type="button" :aria-disabled="state === 'idle'" @click="end">End</button>
    </div>
  </div>
</template>
