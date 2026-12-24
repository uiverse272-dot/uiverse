<script setup lang="ts">
/**
 * Product reviews with a breakdown. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Reviews title="Reviews of the Alder kettle" :reviews="reviews" />
 *
 * The average, the bars and the counts all come from the reviews you pass, so they can't disagree.
 * Press a bar to see only those. The reviews in the example are samples: show your real ones.
 */
import { computed, ref } from "vue";
import { type Review, showDate } from "./reviews-summary";
import Stars from "./Stars.vue";
import "./reviews-summary.css";

const { title, reviews, shop } = defineProps<{ title: string; reviews: Review[]; shop: string }>();

const only = ref(0);
const sort = ref("new");
const average = computed(() => reviews.reduce((n, r) => n + r.stars, 0) / (reviews.length || 1));
const shown = computed(() =>
  reviews
    .filter((r) => !only.value || r.stars === only.value)
    .sort((a, b) => (sort.value === "low" ? a.stars - b.stars : sort.value === "high" ? b.stars - a.stars : 0) || b.date.localeCompare(a.date)),
);

const countOf = (n: number) => reviews.filter((r) => r.stars === n).length;
</script>

<template>
  <section class="uv-revs">
    <div class="uv-revs-in">
      <div class="uv-revs-sum">
        <h2>{{ title }}</h2>
        <div class="uv-revs-avg">
          <b>{{ average.toFixed(1) }}</b>
          <div>
            <Stars :value="Math.round(average * 10) / 10" /><small>{{ reviews.length }} reviews</small>
          </div>
        </div>
        <div class="uv-revs-bars" role="group" aria-label="Show reviews with">
          <button
            v-for="n in [5, 4, 3, 2, 1]"
            type="button"
            :aria-pressed="only === n"
            :disabled="!countOf(n)"
            :aria-label="`${n} stars, ${countOf(n)} reviews`"
            @click="only = only === n ? 0 : n"
          >
            <span>{{ n }} {{ n === 1 ? "star" : "stars" }}</span
            ><i :style="{ '--_p': `${(countOf(n) / reviews.length) * 100}%` }"></i><span>{{ countOf(n) }}</span>
          </button>
        </div>
      </div>
      <div>
        <div class="uv-revs-tools">
          <div>
            <span role="status">Showing {{ shown.length }} of {{ reviews.length }}</span
            ><button v-if="only" type="button" @click="only = 0">Show all</button>
          </div>
          <select aria-label="Sort by" :value="sort" @change="(e) => (sort = (e.target as HTMLSelectElement).value)">
            <option value="new">Newest first</option>
            <option value="high">Highest first</option>
            <option value="low">Lowest first</option>
          </select>
        </div>
        <ul class="uv-revs-list">
          <li v-for="r in shown" :key="r.title">
            <Stars :value="r.stars" />
            <h3>{{ r.title }}</h3>
            <p>{{ r.text }}</p>
            <p class="uv-revs-by">
              {{ r.name }}, <time :datetime="r.date">{{ showDate(r.date) }}</time>
            </p>
            <div v-if="r.reply" class="uv-revs-reply">
              <b>{{ shop }} replied</b>{{ r.reply }}
            </div>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
