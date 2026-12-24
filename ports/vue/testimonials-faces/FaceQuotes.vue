<script setup lang="ts">
/**
 * One quote at a time, picked by face. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FaceQuotes :quotes="[{ text, name, role, face }]" />
 *
 * The faces are radio buttons, so arrow keys work, and CSS alone shows the right quote. The quotes
 * in the example are samples: replace them with things your customers really said.
 */
import { useId } from "vue";
import { RichText } from "./rich";
import type { FaceQuote } from "./types";
import "./testimonials-faces.css";

const { title, quotes } = defineProps<{ title: string; quotes: FaceQuote[] }>();

const name = useId();
</script>

<template>
  <section class="uv-tfac">
    <div class="uv-tfac-in">
      <h2>{{ title }}</h2>
      <div class="uv-tfac-say" aria-live="polite">
        <figure v-for="q in quotes" :key="q.name">
          <blockquote>{{ q.text }}</blockquote>
          <figcaption>
            <b>{{ q.name }}</b
            >, {{ q.role }}
          </figcaption>
        </figure>
      </div>
      <fieldset>
        <legend>Whose words</legend>
        <label v-for="(q, i) in quotes" :key="q.name"
          ><input type="radio" :name="name" :defaultChecked.prop="i === 0" :aria-label="q.name" /><RichText :of="q.face"
        /></label>
      </fieldset>
    </div>
  </section>
</template>
