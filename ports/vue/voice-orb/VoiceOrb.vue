<script setup lang="ts">
/**
 * Voice orb. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <VoiceOrb state="listen" :level="volume" />
 *
 * A living orb for voice products that moves differently while it listens, thinks and speaks, so people know whose turn
 * it is. `level` is `{ current: 0 }`, the loudness from 0 to 1: set `volume.current` from your audio, nothing redraws. One
 * WebGL shader; where WebGL is off you get a plain sphere. Put it in a button if people talk to it by pressing it.
 */
import { computed, ref, useTemplateRef } from "vue";
import { COOL, glCanvas, HEAT, ORB, rgb, shader, stage, type VoiceOrbState, WARM } from "./voice-orb";
import { useEffect } from "./effect";
import "./voice-orb.css";

defineOptions({ inheritAttrs: false });
const {
  state = "idle",
  level,
  size = 420,
  cool = COOL,
  warm = WARM,
} = defineProps<{
  state?: VoiceOrbState;
  level?: { readonly current: number };
  /** Largest width in pixels. It shrinks with its container. */
  size?: number;
  /** Dark, middle and light while idle or listening, then the same while speaking. Any CSS colour except a `var()`. */
  cool?: [string, string, string];
  warm?: [string, string, string];
}>();

const host = useTemplateRef<HTMLSpanElement>("host");
const clock = { current: 4 };
let nudge: (() => void) | undefined;
const live: { state: VoiceOrbState; level?: { readonly current: number }; inks: Record<string, number[]> } = { state, level, inks: {} };
const life = ref(0);
const palette = computed(() => [...cool, ...warm].join("|"));

useEffect(() => {
  live.inks = Object.fromEntries(palette.value.split("|").map((c, i) => [["c0", "c1", "c2", "h0", "h1", "h2"][i], rgb(c)]));
  nudge?.();
}, [palette]);
useEffect(() => {
  live.state = state;
  live.level = level;
  nudge?.();
}, [() => state, () => level]);

useEffect(() => {
  if (!host.value) return;
  let halt = () => {};
  const { canvas, remove } = glCanvas(host.value, () => {
    halt();
    life.value = life.value + 1;
  });
  const paint = shader(canvas, ORB);
  if (!paint) return remove();
  const now = { loud: 0, think: 0, warm: 0, awake: 0 };
  let t = 4,
    turned = 0;
  const { wake, stop } = stage(
    canvas,
    clock,
    () => 1,
    () => {},
    (_, dt, still) => {
      const { state: s, level: read, inks } = live;
      const heard = s === "listen" || s === "speak" ? Math.max(0, Math.min(1, read?.current ?? 0.3)) : 0;
      const near = (rate: number) => (still ? 1 : 1 - Math.pow(1 - rate, dt * 60));
      now.loud += ((still ? 0 : heard) - now.loud) * near(0.22);
      now.think += (+(s === "think") - now.think) * near(0.06);
      now.warm += (HEAT[s] - now.warm) * near(0.06);
      now.awake += (+(s !== "idle") - now.awake) * near(0.06);
      if (!still) {
        t += dt * (1 + now.loud * 1.3);
        turned += dt * now.think * 2.4;
      }
      paint({ time: t, loud: now.loud, think: turned, warm: now.warm, awake: now.awake, ...inks });
    },
  );
  nudge = wake;
  halt = stop;
  return () => {
    nudge = undefined;
    stop();
    remove();
  };
}, [life]);
</script>

<template>
  <span class="uv-orb" :style="{ inlineSize: `${size}px` }" v-bind="$attrs"><span ref="host" aria-hidden="true"></span></span>
</template>
