<script setup lang="ts">
/**
 * Desert camp FAQ, right to left. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <DesertFaq title="قبل أن تنطلق" :items="[{ question: '…', answer: '…' }]" :action="{ label: 'احجز', href: '/book' }" />
 *
 * Night over the dunes, drawn in CSS and one SVG. One answer is open at a time, and each one that
 * opens lights the fire a little more. No scripts are needed for any of it.
 */
import { useId } from "vue";
import "./faq-desert-camp.css";

const { title, intro, items, action } = defineProps<{
  title: string;
  intro: string;
  items: { question: string; answer: string }[];
  action: { label: string; href: string };
}>();

const name = useId();
</script>

<template>
  <section class="uv-fqds" dir="rtl" lang="ar">
    <div class="uv-fqds-in">
      <h2>{{ title }}</h2>
      <p>{{ intro }}</p>
      <details v-for="(x, i) in items" :key="x.question" :name="name" :open="i === 0">
        <summary>{{ x.question }}</summary>
        <p>{{ x.answer }}</p>
      </details>
      <a class="uv-fqds-act" :href="action.href">{{ action.label }}</a>
    </div>
    <svg class="uv-fqds-dunes" viewBox="0 0 1200 290" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 150c180-70 330-60 520 0s420 40 680-50v190H0z" fill="#7a3352" />
      <path d="M0 210c240-80 420-30 620 0s380 0 580-70v150H0z" fill="#4a2148" />
      <circle class="uv-fqds-glow" cx="600" cy="214" r="92" fill="#ff9a3d" />
      <path d="M470 232l64-92 64 92zM690 236l46-68 46 68z" fill="#1c1030" />
      <path d="M534 140l14 92h-28zM736 168l10 68h-20z" fill="#e98a4c" />
      <path class="uv-fqds-fire" d="M632 236c-18-14-14-34 0-54 2 12 12 14 10 26 6-4 6-8 6-12 12 16 8 32-4 40z" fill="#ffc163" />
      <path d="M0 262c300-50 520-30 700-20s340 0 500-26v74H0z" fill="#2b1534" />
    </svg>
  </section>
</template>
