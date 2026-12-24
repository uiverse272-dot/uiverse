<script setup lang="ts">
/**
 * Light switch. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <LightSwitchCta off="It's dark in here." on="Much better." text="…" :action="{ label: 'Switch to us', href: '/join' }" />
 *
 * Flip the switch and the room lights up. The switch is a checkbox, the room is one SVG, and CSS
 * does the rest. The link works in the dark too.
 */
import "./cta-light-switch.css";

const {
  off,
  on,
  text,
  action,
  label = "Room light",
} = defineProps<{
  /** the headline in the dark, and with the light on */
  off: string;
  on: string;
  text: string;
  action: { label: string; href: string };
  label?: string;
}>();
</script>

<template>
  <section class="uv-clsw">
    <div class="uv-clsw-in">
      <div class="uv-clsw-say">
        <h2>
          <span>{{ off }}</span
          ><span>{{ on }}</span>
        </h2>
        <p>{{ text }}</p>
        <div class="uv-clsw-act">
          <label><input type="checkbox" role="switch" :aria-label="label" /><i></i></label><a :href="action.href">{{ action.label }}</a>
        </div>
      </div>
      <svg class="uv-clsw-room" viewBox="0 0 600 480" aria-hidden="true">
        <path class="uv-clsw-beam" d="M392 128h76l92 292H300z" fill="#fff4cf" />
        <g>
          <path d="M428 0h4v78h-4z" fill="#5b3a17" />
          <path d="M388 128c0-30 16-52 42-52s42 22 42 52z" fill="#e4572e" />
          <path d="M58 60h150v170H58z" fill="#fff" />
          <path d="M70 72h126v146H70z" fill="#8fc7dd" />
          <path d="M70 172c30-26 60-20 126 0v46H70z" fill="#5f9b63" />
          <path d="M130 72h6v146h-6z" fill="#fff" />
          <path d="M0 420h600v60H0z" fill="#a8622b" />
          <path d="M96 420c-14-60 0-110 30-110s44 50 30 110z" fill="#2f7a5c" />
          <path
            d="M126 312c-34-20-58-4-64 24 30 0 50-6 64-24zm0 0c34-20 58-4 64 24-30 0-50-6-64-24zm0 20c-26 0-44 18-42 44 24-6 38-22 42-44zm0 0c26 0 44 18 42 44-24-6-38-22-42-44z"
            fill="#3f9a6f"
          />
          <path d="M94 376h64l-8 48h-48z" fill="#d1495b" />
          <path d="M296 262c0-24 16-38 40-38h96c24 0 40 14 40 38v110H296z" fill="#23647a" />
          <path d="M270 318c0-18 34-18 34 0v44h160v-44c0-18 34-18 34 0v80H270z" fill="#2f7f99" />
          <path d="M306 344h156v28H306z" fill="#3b95b1" />
          <path d="M284 398h12v24h-12zM472 398h12v24h-12z" fill="#5b3a17" />
          <path d="M352 346c-4-26 10-40 30-40s50 10 56 40z" fill="#3a3a44" />
          <path d="M344 318c0-14 8-22 20-22s20 8 20 22-8 20-20 20-20-6-20-20z" fill="#3a3a44" />
          <path d="M347 304l2-16 12 9zM381 304l-2-16-12 9z" fill="#3a3a44" />
          <path d="M432 340c22 4 30-10 22-24" fill="none" stroke="#3a3a44" stroke-width="9" stroke-linecap="round" />
          <path d="M354 318c3 3 7 3 9 0m4 0c3 3 7 3 9 0" fill="none" stroke="#f5d9a8" stroke-width="2.4" stroke-linecap="round" />
          <path d="M518 420v-66h52v66zM508 344h72v12h-72z" fill="#7d4620" />
          <path d="M528 320h32l-4 24h-24z" fill="#fff" />
        </g>
        <g class="uv-clsw-eyes" style="filter: none">
          <ellipse cx="357" cy="318" rx="4.5" ry="6" fill="#ffe27a" />
          <ellipse cx="372" cy="318" rx="4.5" ry="6" fill="#ffe27a" />
          <path d="M356 313h2v10h-2zM371 313h2v10h-2z" fill="#1b2130" />
        </g>
      </svg>
    </div>
  </section>
</template>
