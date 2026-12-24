<script setup lang="ts">
/**
 * Searchable FAQ. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FaqSearch title="Questions about hiring a bike" :items="items" :contact="{ label: 'Ask us', href: '/contact' }" />
 *
 * Looks through questions and answers as you type, marks what matched, and counts it out loud for
 * screen readers. Answers are native details elements.
 */
import { computed, ref } from "vue";
import { type FaqItem } from "./faq-search";
import Marked from "./Marked.vue";
import "./faq-search.css";

const { title, items, contact } = defineProps<{ title: string; items: FaqItem[]; contact: { label: string; href: string } }>();

const query = ref("");
const topic = ref("");
const q = computed(() => query.value.trim().toLowerCase());
const found = computed(() =>
  items.filter((x) => (!topic.value || x.topic === topic.value) && `${x.question} ${x.answer}`.toLowerCase().includes(q.value)),
);
</script>

<template>
  <section class="uv-fqse">
    <div class="uv-fqse-in">
      <div class="uv-fqse-side">
        <h2>{{ title }}</h2>
        <div class="uv-fqse-find">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg
          ><input
            type="search"
            aria-label="Search the questions"
            placeholder="Try “rain”"
            :value="query"
            @input="(e) => (query = (e.target as HTMLInputElement).value)"
          />
        </div>
        <div class="uv-fqse-topics" role="group" aria-label="Topic">
          <button v-for="t in ['', ...new Set(items.map((x) => x.topic))]" :key="t" type="button" :aria-pressed="t === topic" @click="topic = t">
            {{ t || "All" }}
          </button>
        </div>
      </div>
      <div>
        <p class="uv-fqse-count" role="status">{{ found.length }} {{ found.length === 1 ? "answer" : "answers" }}</p>
        <details v-for="x in found" :key="x.question">
          <summary>
            <span><Marked :text="x.question" :q="q" /></span>
          </summary>
          <p><Marked :text="x.answer" :q="q" /></p>
        </details>
        <p v-if="!found.length" class="uv-fqse-none">
          We haven’t answered that one yet. <a :href="contact.href">{{ contact.label }}</a>
        </p>
      </div>
    </div>
  </section>
</template>
