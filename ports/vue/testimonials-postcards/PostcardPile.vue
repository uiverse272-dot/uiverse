<script setup lang="ts">
/**
 * Testimonials as a pile of postcards. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <PostcardPile title="Mail from the road" :cards="[{ text, name, place, art }]" />
 *
 * The top card slides off and goes to the back. The quotes in the example are samples: replace them
 * with things your customers really said.
 */
import { ref } from "vue";
import { RichText } from "./rich";
import type { Postcard } from "./types";
import "./testimonials-postcards.css";

const { title, intro, cards } = defineProps<{ title: string; intro: string; cards: Postcard[] }>();

const top = ref(0);
const off = ref(-1);
const go = (by: number) => {
  off.value = by > 0 ? top.value : -1;
  top.value = (top.value + by + cards.length) % cards.length;
};
</script>

<template>
  <section class="uv-tpst">
    <div class="uv-tpst-in">
      <div>
        <h2>{{ title }}</h2>
        <p>{{ intro }}</p>
        <div class="uv-tpst-go">
          <button type="button" aria-label="Previous card" @click="go(-1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button
          ><button type="button" aria-label="Next card" @click="go(1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button
          ><span role="status">{{ top + 1 }} of {{ cards.length }}</span>
        </div>
      </div>
      <div class="uv-tpst-pile">
        <figure
          v-for="(c, i) in cards"
          :key="c.name"
          class="uv-tpst-card"
          :data-off="i === off ? '' : undefined"
          :aria-hidden="(i - top + cards.length) % cards.length > 0"
          :style="{ '--_at': (i - top + cards.length) % cards.length }"
        >
          <blockquote>{{ c.text }}</blockquote>
          <figcaption>
            <div class="uv-tpst-stamp" aria-hidden="true"><RichText :of="c.art" /></div>
            <span
              ><b>{{ c.name }}</b></span
            ><span>{{ c.place }}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
