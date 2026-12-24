<script setup lang="ts">
import { EVERY, type VoiceSource } from "./voice-waveform";
import VoiceWaveform from "./VoiceWaveform.vue";
import "./voice-waveform.css";

/** Made-up speech for the demo: bursts of energy with pauses between words. */
const pretend: VoiceSource = async () => {
  let n = 0;
  return {
    level() {
      const t = n++ * EVERY,
        word = Math.max(0, Math.sin(t / 380) + Math.sin(t / 170) * 0.5);
      return Math.min(1, 0.06 + word * (0.45 + 0.4 * Math.abs(Math.sin(n * 0.34))) * (0.7 + Math.random() * 0.5));
    },
    stop() {},
  };
};
</script>

<template>
  <div class="uv-vwav-demo">
    <VoiceWaveform :source="pretend" />
    <p>Press the red button to record. This demo makes up its sound.</p>
  </div>
</template>
