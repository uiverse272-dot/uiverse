<script setup lang="ts">
/**
 * Pocket rhythm sequencer. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <LoopGrid title="BEAT/08" :default-pattern="['x..xx...', '..x...x.']" @change="(rows) => save(rows)" />
 *
 * An eight-step drum machine whose sounds are made in the browser, no files. Notes are booked ahead on the audio clock,
 * so the beat stays even while the page is busy. Arrow keys move between pads. It stops when the tab is hidden.
 */
import { computed, onBeforeUnmount, ref, shallowRef, useId, useTemplateRef } from "vue";
import { BEAT, KIT, type LoopTrack } from "./loop-grid";
import { useEffect } from "./effect";
import "./loop-grid.css";

defineOptions({ inheritAttrs: false });
const {
  title = "BEAT/08",
  tracks = KIT,
  defaultPattern = BEAT,
  defaultTempo = 112,
  onChange,
} = defineProps<{
  title?: string;
  tracks?: LoopTrack[];
  /** One text per track, `x` for a hit. Its length is the number of steps. */
  defaultPattern?: string[];
  defaultTempo?: number;
  onChange?: (pattern: string[]) => void;
}>();

const steps = computed(() => Math.max(1, ...defaultPattern.map((r) => r.length)));
const id = useId();
const pattern = shallowRef(tracks.map((_, i) => (defaultPattern[i] ?? "").padEnd(steps.value, ".")));
const tempo = ref(defaultTempo);
const playing = ref(false);
const live = ref(-1);
const cleared = shallowRef<string[]>();
const spot = shallowRef([0, 0]);
const grid = useTemplateRef<HTMLDivElement>("grid");
let audio: AudioContext | undefined;
const empty = computed(() => !pattern.value.some((r) => r.includes("x")));
onBeforeUnmount(() => {
  void audio?.close();
  audio = undefined;
});

useEffect(() => {
  const ctx = audio;
  if (!playing.value || !ctx) return;
  let next = ctx.currentTime + 0.05,
    step = 0;
  const booked: { step: number; when: number }[] = [];
  const book = () => {
    while (next < ctx.currentTime + 0.12) {
      const { pattern: rows, tempo: bpm, tracks: kit } = { pattern: pattern.value, tempo: tempo.value, tracks };
      kit.forEach((t, i) => {
        if (rows[i]?.[step] === "x") t.hit(ctx, next);
      });
      booked.push({ step, when: next });
      step = (step + 1) % steps.value;
      next += 30 / bpm;
    }
    while (booked.length > 1 && booked[1].when <= ctx.currentTime) booked.shift();
    if (booked[0]?.when <= ctx.currentTime) live.value = booked[0].step;
  };
  const timer = setInterval(book, 25),
    hidden = () => {
      if (document.hidden) playing.value = false;
    };
  document.addEventListener("visibilitychange", hidden);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", hidden);
    live.value = -1;
  };
}, [playing, steps]);

const change = (rows: string[]) => {
  pattern.value = rows;
  onChange?.(rows);
};
function toggle(row: number, step: number) {
  change(pattern.value.map((r, i) => (i === row ? r.slice(0, step) + (r[step] === "x" ? "." : "x") + r.slice(step + 1) : r)));
  cleared.value = undefined;
}
async function play() {
  if (playing.value) {
    playing.value = false;
    return;
  }
  audio ??= new AudioContext();
  await audio.resume();
  if (audio) playing.value = true;
}
function arrows(e: KeyboardEvent) {
  const rtl = getComputedStyle(e.currentTarget as Element).direction === "rtl" ? -1 : 1;
  const d = { ArrowLeft: [0, -rtl], ArrowRight: [0, rtl], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
  if (!d) return;
  e.preventDefault();
  const row = Math.max(0, Math.min(tracks.length - 1, spot.value[0] + d[0])),
    step = Math.max(0, Math.min(steps.value - 1, spot.value[1] + d[1]));
  spot.value = [row, step];
  grid.value?.querySelector<HTMLElement>(`[data-at="${row}-${step}"]`)?.focus();
}
</script>

<template>
  <div role="group" :aria-label="title" class="uv-loop" v-bind="$attrs">
    <div class="uv-loop-row">
      <b aria-hidden="true">{{ title }}</b
      ><button
        type="button"
        class="uv-loop-clear"
        @click="
          () => {
            if (empty && cleared) {
              change(cleared);
              cleared = undefined;
            } else if (!empty) {
              cleared = pattern;
              change(pattern.map((r) => '.'.repeat(r.length)));
            }
          }
        "
      >
        {{ empty && cleared ? "Restore" : "Clear" }}
      </button>
    </div>
    <div ref="grid" role="group" aria-label="Pads" class="uv-loop-pads" :style="{ '--_n': steps }" @keydown="arrows">
      <div v-for="(t, i) in tracks" :key="t.name" :style="{ '--_c': t.color }">
        <small aria-hidden="true">{{ t.name }}</small
        ><button
          v-for="(_, s) in steps"
          :key="s"
          type="button"
          :data-at="`${i}-${s}`"
          :data-live="s === live || undefined"
          :aria-label="`${t.name} ${s + 1}`"
          :aria-pressed="pattern[i]?.[s] === 'x'"
          :tabindex="spot[0] === i && spot[1] === s ? 0 : -1"
          @focusin="spot = [i, s]"
          @click="toggle(i, s)"
        ></button>
      </div>
    </div>
    <div class="uv-loop-row">
      <button type="button" class="uv-loop-play" @click="play">{{ playing ? "Stop" : "Play" }}</button>
      <div class="uv-loop-tempo">
        <label :for="id">{{ tempo }} BPM</label
        ><input
          :id="id"
          type="range"
          :min="60"
          :max="180"
          :value="tempo"
          :aria-valuetext="`${tempo} beats a minute`"
          @input="(e) => (tempo = +(e.target as HTMLInputElement).value)"
        />
      </div>
    </div>
  </div>
</template>
