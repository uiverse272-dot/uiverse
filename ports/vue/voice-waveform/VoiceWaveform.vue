<script setup lang="ts">
/**
 * Voice waveform. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <VoiceWaveform :source="microphone((clip) => upload(clip))" />
 *
 * A recorder bar: press to record, bars scroll in as you speak and the timer runs. `microphone` asks for permission and
 * hands you the recording as a Blob when you stop. Any other sound works too: a source is a function that starts it and
 * returns its loudness, 0 to 1.
 */
import { ref, useTemplateRef } from "vue";
import { BAR, cantHear, clock, EVERY, GAP, microphone, type VoiceSource } from "./voice-waveform";
import { useEffect } from "./effect";
import "./voice-waveform.css";

defineOptions({ inheritAttrs: false });
const {
  source,
  onStart,
  onStop,
  problem = cantHear,
} = defineProps<{
  source?: VoiceSource;
  onStart?: () => void;
  /** Called with the length in seconds. */
  onStop?: (seconds: number) => void;
  /** What to say when the source can't start, for example when permission is refused. */
  problem?: (error: unknown) => string;
}>();

const canvas = useTemplateRef<HTMLCanvasElement>("canvas");
let bars: number[] = [];
let paint: (() => void) | undefined;
const on = ref(false);
const starting = ref(false);
const seconds = ref(0);
const error = ref("");
let tape: { level: () => number; stop: () => void } | null = null;
let began = 0;
let alive = true;

useEffect(() => {
  alive = true;
  return () => {
    alive = false;
    tape?.stop();
    tape = null;
  };
});

useEffect(() => {
  const cv = canvas.value,
    ctx = cv?.getContext("2d");
  if (!cv || !ctx) return;
  const draw = () => {
    const w = cv.clientWidth,
      h = cv.clientHeight,
      ink = getComputedStyle(cv).color;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    bars.forEach((v, i) => {
      const tall = Math.max(3, v * h * 0.95),
        fade = Math.min(1, i / 8);
      ctx.globalAlpha = on.value ? 0.25 + 0.75 * fade : 0.18 + 0.32 * fade;
      ctx.beginPath();
      ctx.roundRect(i * (BAR + GAP), (h - tall) / 2, BAR, tall, BAR / 2);
      ctx.fill();
    });
  };
  paint = draw;
  const box = new ResizeObserver(() => {
    const dpr = Math.min(devicePixelRatio || 1, 2),
      n = Math.max(1, Math.floor(cv.clientWidth / (BAR + GAP))),
      old = bars;
    cv.width = cv.clientWidth * dpr;
    cv.height = cv.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* before anything is recorded: a quiet line that already looks like speech */
    if (old.length !== n)
      bars = Array.from({ length: n }, (_, i) => old[old.length - n + i] ?? 0.12 + 0.5 * Math.abs(Math.sin(i * 0.37) * Math.sin(i * 0.11)));
    draw();
  });
  box.observe(cv);
  draw();
  return () => box.disconnect();
}, [on]);

useEffect(() => {
  if (!on.value) return;
  const t = setInterval(() => {
    bars = [...bars.slice(1), Math.max(0, Math.min(1, tape?.level() ?? 0))];
    paint?.();
    seconds.value = Math.floor((performance.now() - began) / 1000);
  }, EVERY);
  return () => clearInterval(t);
}, [on]);

async function press() {
  if (starting.value) return;
  if (on.value) {
    tape?.stop();
    tape = null;
    on.value = false;
    onStop?.((performance.now() - began) / 1000);
    return;
  }
  error.value = "";
  starting.value = true;
  try {
    const heard = await (source ?? microphone())();
    /* gone while the permission question was open: don't leave the microphone on */
    if (!alive) return heard.stop();
    tape = heard;
    began = performance.now();
    seconds.value = 0;
    on.value = true;
    onStart?.();
  } catch (e) {
    if (alive) error.value = problem(e);
  } finally {
    if (alive) starting.value = false;
  }
}
</script>

<template>
  <div class="uv-vwav" :data-on="on || undefined" v-bind="$attrs">
    <button type="button" :aria-label="on ? 'Stop recording' : 'Record'" :aria-busy="starting" @click="press"><i></i></button
    ><span v-if="error" class="uv-vwav-no" aria-hidden="true">{{ error }}</span
    ><canvas ref="canvas" aria-hidden="true" :hidden="!!error"></canvas><span class="uv-vwav-time" role="timer">{{ clock(seconds) }}</span
    ><span class="uv-vwav-sr" aria-live="polite">{{ error }}</span>
  </div>
</template>
