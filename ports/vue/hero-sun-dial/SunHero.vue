<script setup lang="ts">
/**
 * Hero with a sun you can move. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <SunHero title="Your roof has a day job." text="…" :action="{ label: 'Measure my roof', href: '/quote' }" :peak="6.4" />
 *
 * One slider runs the whole day: sky, sun, windows and the power coming off the roof. The scene is a
 * paused CSS animation, and the slider only says how far along it is.
 */
import { computed, ref, useId } from "vue";
import "./hero-sun-dial.css";

const {
  title,
  text,
  action,
  peak,
  start = 0.42,
} = defineProps<{
  title: string;
  text: string;
  action: { label: string; href: string };
  /** kilowatts at noon */
  peak: number;
  /** when the scene opens: 0 is five in the morning, 1 is nine at night */
  start?: number;
}>();

const id = useId();
const t = ref(start);
const minutes = computed(() => Math.round((5 + t.value * 16) * 12) * 5);
const time = computed(() => `${String(Math.floor(minutes.value / 60)).padStart(2, "0")}:${String(minutes.value % 60).padStart(2, "0")}`);
const power = computed(() => (peak * Math.max(0, Math.sin(((t.value - 0.13) / 0.74) * Math.PI)) ** 1.3 || 0).toFixed(1));
const says = computed(() => (+power.value ? `Making ${power.value} kW` : "Resting until morning"));
</script>

<template>
  <section class="uv-hsun" :style="{ '--_t': t }">
    <div class="uv-hsun-scene" aria-hidden="true">
      <div class="uv-hsun-moves uv-hsun-stars"></div>
      <div class="uv-hsun-moves uv-hsun-sun"></div>
      <svg viewBox="0 0 1280 680" preserveAspectRatio="xMaxYMax slice">
        <path d="M0 520c200-70 380-60 620-10s440 20 660-40v210H0z" fill="#3f8f6a" />
        <path d="M0 580c260-60 520-30 760-10s380-10 520-40v300H0z" fill="#2f7355" />
        <path d="M770 380h330v210H770z" fill="#fff4e0" />
        <path d="M724 392L826 262h300l54 130z" fill="#41454f" />
        <g fill="#1c3f7c" stroke="#8fb4e6" stroke-width="2.5">
          <path
            d="M796 372l32-42h62l-20 42zM814 322l32-42h62l-20 42zM882 372l20-42h62l-8 42zM906 322l18-42h62l-8 42zM968 372l6-42h62l6 42zM990 322l4-42h62l8 42zM1054 372l-6-42h62l18 42zM1074 322l-8-42h50l18 42z"
          />
        </g>
        <path d="M808 430h72v72h-72zM988 430h72v72h-72z" fill="#9fc4d6" />
        <path d="M902 452h62v138h-62z" fill="#d2603a" />
        <g class="uv-hsun-moves uv-hsun-shade">
          <path
            d="M0 520c200-70 380-60 620-10 60 12 110 20 160 24V392h-56l102-130h300l54 130h-80v112c60-8 120-20 180-34v400H0z"
            fill="#0c1430"
            opacity=".62"
          />
        </g>
        <g class="uv-hsun-moves uv-hsun-lamps">
          <path d="M808 430h72v72h-72zM988 430h72v72h-72z" fill="#ffd76a" />
          <path d="M844 430v72M1024 430v72" stroke="#a86a1a" stroke-width="4" />
        </g>
        <path d="M1150 590c-6-60-4-80 0-100 6 20 6 60 4 100z" fill="#5b3a22" />
        <circle cx="1150" cy="470" r="46" fill="#2c6b4c" />
        <circle cx="1182" cy="496" r="30" fill="#35795a" />
      </svg>
    </div>
    <div class="uv-hsun-in">
      <h2>{{ title }}</h2>
      <p>{{ text }}</p>
      <a :href="action.href">{{ action.label }}</a>
    </div>
    <div class="uv-hsun-dial">
      <output :for="id"
        >{{ time }}<b>{{ says }}</b></output
      ><input
        :id="id"
        type="range"
        :min="0"
        :max="1"
        :step="0.005"
        :value="t"
        aria-label="Time of day"
        :aria-valuetext="`${time}. ${says}`"
        @input="(e) => (t = +(e.target as HTMLInputElement).value)"
      />
    </div>
  </section>
</template>
