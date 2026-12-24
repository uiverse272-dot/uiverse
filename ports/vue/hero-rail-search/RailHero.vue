<script setup lang="ts">
/**
 * Hero with a journey search. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <RailHero title="Go by train. Look out of the window." :places="places" @search="(trip) => router.push(url(trip))" />
 *
 * From, to, a swap button, the day and how many are going. The date field is the browser's own, and
 * places are suggested as people type.
 */
import { ref, useId, useTemplateRef } from "vue";
import { FAR, TREES, type Trip } from "./hero-rail-search";
import "./hero-rail-search.css";

const {
  title,
  places,
  from: from0 = "",
  onSearch,
} = defineProps<{
  title: string;
  places: string[];
  from?: string;
  /** resolves to the line to show under the form */
  onSearch: (trip: Trip) => string | Promise<string>;
}>();

const id = useId();
const from = ref(from0);
const to = ref("");
const said = ref("");
const toField = useTemplateRef<HTMLInputElement>("toField");
async function submit(e: SubmitEvent) {
  e.preventDefault();
  if (from.value.trim().toLowerCase() === to.value.trim().toLowerCase()) {
    said.value = "You're already there. Pick somewhere else to go.";
    return toField.value?.focus();
  }
  const data = new FormData(e.currentTarget as HTMLFormElement);
  said.value = await onSearch({ from: from.value.trim(), to: to.value.trim(), day: String(data.get("day")), people: Number(data.get("people")) });
}

const onClick = () => {
  const wasFrom = from.value;
  from.value = to.value;
  to.value = wasFrom;
};
</script>

<template>
  <section class="uv-hral">
    <div class="uv-hral-in">
      <h2>{{ title }}</h2>
      <form @submit="submit">
        <label
          >From<input
            name="from"
            :list="`${id}-places`"
            required
            :value="from"
            @input="(e) => (from = (e.target as HTMLInputElement).value)" /></label
        ><button type="button" class="uv-hral-swap" aria-label="Swap from and to" @click="onClick">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4" /></svg></button
        ><label
          >To<input
            name="to"
            ref="toField"
            :list="`${id}-places`"
            required
            :value="to"
            @input="(e) => (to = (e.target as HTMLInputElement).value)" /></label
        ><label>Day<input name="day" type="date" required /></label
        ><label
          >Going<select name="people">
            <option v-for="n in [1, 2, 3, 4, 5, 6]" :key="n" :value="n">{{ n === 1 ? "Just me" : `${n} people` }}</option>
          </select></label
        ><button class="uv-hral-go">Find trains</button
        ><datalist :id="`${id}-places`"><option v-for="p in places" :key="p" :value="p"></option></datalist>
      </form>
      <p class="uv-hral-say" role="status">{{ said }}</p>
    </div>
    <div class="uv-hral-land" aria-hidden="true">
      <svg viewBox="0 0 1280 260" preserveAspectRatio="xMidYMax slice">
        <g class="uv-hral-far">
          <path :d="FAR" fill="#e08a62" />
          <path :d="FAR" transform="translate(1280)" fill="#e08a62" />
        </g>
        <path d="M0 176c220-40 420-30 660-8s420 8 620-18v110H0z" fill="#4c7a5e" />
        <g class="uv-hral-near" fill="#2f5b47">
          <path :d="TREES" />
          <path :d="TREES" transform="translate(1280)" />
        </g>
        <path d="M0 214h1280v46H0z" fill="#23233f" />
        <path d="M0 220h1280" stroke="#e9c58e" stroke-width="4" stroke-dasharray="16 12" />
        <g class="uv-hral-train">
          <g>
            <ellipse class="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" />
            <ellipse class="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" />
            <ellipse class="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" />
          </g>
          <g v-for="x in [290, 480]" :key="x">
            <path :d="`M${x} 142h178v58H${x}z`" fill="#d8412f" />
            <path :d="`M${x - 4} 134h186v10H${x - 4}z`" fill="#23233f" />
            <path v-for="w in [14, 54, 94, 134]" :key="w" :d="`M${x + w} 154h30v22h-30z`" fill="#ffe7ad" />
            <path :d="`M${x + 178} 190h12v6h-12z`" fill="#23233f" />
            <circle :cx="x + 34" cy="204" r="11" fill="#12122a" />
            <circle :cx="x + 144" cy="204" r="11" fill="#12122a" />
          </g>
          <path d="M670 122h78v78h-78z" fill="#23507a" />
          <path d="M660 114h98v10h-98z" fill="#23233f" />
          <path d="M684 136h40v28h-40z" fill="#ffe7ad" />
          <path d="M748 150h144c10 0 16 8 16 18v32H748z" fill="#23507a" />
          <path d="M868 122h26v30h-26zM862 114h38v10h-38z" fill="#23233f" />
          <path d="M796 136h26v16h-26z" fill="#e9b84a" />
          <path d="M900 194l34 16h-34z" fill="#23233f" />
          <circle cx="700" cy="200" r="16" fill="#12122a" />
          <circle cx="776" cy="200" r="16" fill="#12122a" />
          <circle cx="826" cy="200" r="16" fill="#12122a" />
          <circle cx="880" cy="204" r="11" fill="#12122a" />
        </g>
      </svg>
    </div>
  </section>
</template>
