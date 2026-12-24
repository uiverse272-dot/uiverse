<script setup lang="ts">
/**
 * FAQ accordion. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Faq title="Help with your care" :topics="[{ id: 'visits', name: 'Visits', items: [{ id: 'book', question: 'How do I book?', answer: ['Choose [Book a visit].'] }] }]" />
 *
 * Search marks the words it finds and opens the answers they are in; the topic counts follow along.
 * `/page#book` opens that question. Answers are native details elements and every topic is in the
 * server's HTML, so without JavaScript the whole list is there to read.
 */
import { computed, nextTick, ref, shallowRef, useId, useTemplateRef } from "vue";
import { count, fold, type Question, type Topic, type VoteProps } from "./faq-accordion";
import { useEffect } from "./effect";
import CopyLink from "./CopyLink.vue";
import Icon from "./Icon.vue";
import Marked from "./Marked.vue";
import Vote from "./Vote.vue";
import "./faq-accordion.css";

const {
  title,
  intro,
  topics,
  open: given,
  onVote,
  reasons = ["Not clear", "Didn't answer my question", "Out of date"],
  contact,
  placeholder = "Search questions",
} = defineProps<{
  title: string;
  intro?: string;
  topics: Topic[];
  /** ids of the questions that start open; the first one by default */
  open?: string[];
  /** asks "Was this helpful?" under each answer; a rejection is shown there */
  onVote?: VoteProps["onVote"];
  /** offered after a No */
  reasons?: string[];
  /** the way to a person, beside the list and when nothing matches */
  contact?: { note: string; label: string; href: string };
  placeholder?: string;
}>();

const start = computed(() => given ?? topics[0]?.items.slice(0, 1).map((i) => i.id) ?? []);
const uid = useId();
const input = useTemplateRef<HTMLInputElement>("input");
const tabs = useTemplateRef<HTMLDivElement>("tabs");
const at = ref(topics[0]?.id);
const query = ref("");
const open = shallowRef(start.value);
const found = shallowRef<string[]>([]);
const split = (text: string) => [...new Set(fold(text).split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length);
const answerOf = (item: Question) => fold(item.answer.join(" ").replace(/[[\]]/g, ""));
const matches = (item: Question, words: string[]) => words.every((w) => fold(item.question).includes(w) || answerOf(item).includes(w));
const words = computed(() => split(query.value));
const searching = computed(() => words.value.length > 0);
const counts = computed(() => topics.map((t) => t.items.filter((i) => matches(i, words.value)).length));
const elsewhere = computed(() => topics.filter((t, i) => t.id !== at.value && counts.value[i]));
const shown = computed(() => (searching.value ? found.value : open.value));

function search(text: string) {
  const next = split(text);
  query.value = text;
  found.value = topics
    .flatMap((t) => t.items)
    .filter((i) => matches(i, next) && (open.value.includes(i.id) || next.some((w) => answerOf(i).includes(w))))
    .map((i) => i.id);
}
const clear = () => {
  search("");
  input.value?.focus();
};
const toggle = (id: string, on: boolean) => {
  const flip = (ids: string[]) => (on === ids.includes(id) ? ids : on ? [...ids, id] : ids.filter((x) => x !== id));
  if (searching.value) found.value = flip(found.value);
  else open.value = flip(open.value);
};

/* a link to one question */
useEffect(() => {
  const follow = async () => {
    const id = decodeURIComponent(location.hash.slice(1)),
      topic = topics.find((t) => t.items.some((i) => i.id === id));
    if (!topic) return;
    (() => {
      query.value = "";
      at.value = topic.id;
      open.value = open.value.includes(id) ? open.value : [...open.value, id];
    })();
    await nextTick();
    document.getElementById(id)?.scrollIntoView();
  };
  const first = requestAnimationFrame(follow);
  addEventListener("hashchange", follow);
  return () => {
    cancelAnimationFrame(first);
    removeEventListener("hashchange", follow);
  };
}, [() => topics]);
useEffect(() => {
  const key = (e: KeyboardEvent) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    input.value?.focus();
  };
  addEventListener("keydown", key);
  return () => removeEventListener("keydown", key);
});

function onTabKey(e: KeyboardEvent, i: number) {
  const n = topics.length,
    to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  at.value = topics[to].id;
  (tabs.value!.children[to] as HTMLElement).focus();
}

const onClick = (o: Topic) => () => {
  at.value = o.id;
  document.getElementById(`${uid}-${o.id}`)?.focus();
};
</script>

<template>
  <div class="uv-fqac">
    <div class="uv-fqac-in">
      <div class="uv-fqac-side">
        <div>
          <h2>{{ title }}</h2>
          <p v-if="intro">{{ intro }}</p>
        </div>
        <div class="uv-fqac-search" role="search">
          <Icon d="M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0ZM20 20l-4.400-4.400" /><input
            ref="input"
            type="search"
            :aria-label="placeholder"
            :placeholder="placeholder"
            autocomplete="off"
            :spellcheck="false"
            :value="query"
            @input="(e) => search((e.target as HTMLInputElement).value)"
            @keydown="
              (e) => {
                if (e.key === 'Escape' && query) {
                  e.preventDefault();
                  search('');
                }
              }
            "
          /><button v-if="query" type="button" aria-label="Clear search" @click="clear">Clear</button><kbd v-else aria-hidden="true">/</kbd>
        </div>
        <div class="uv-fqac-tabs" role="tablist" aria-label="Topics" aria-orientation="vertical" ref="tabs">
          <button
            v-for="(t, i) in topics"
            :key="t.id"
            type="button"
            role="tab"
            :id="`${uid}-${t.id}`"
            :aria-controls="`${uid}-${t.id}-panel`"
            :aria-selected="t.id === at"
            :aria-label="`${t.name}, ${count(counts[i])}`"
            :tabindex="t.id === at ? 0 : -1"
            @click="at = t.id"
            @keydown="(e) => onTabKey(e, i)"
          >
            <Icon v-if="t.icon" :d="t.icon" /><span>{{ t.name }}</span
            ><small>{{ counts[i] }}</small>
          </button>
        </div>
        <div v-if="contact" class="uv-fqac-more">
          <p>{{ contact.note }}</p>
          <a :href="contact.href">{{ contact.label }}</a>
        </div>
      </div>
      <div>
        <section
          v-for="(t, i) in topics"
          :key="t.id"
          class="uv-fqac-topic"
          role="tabpanel"
          :id="`${uid}-${t.id}-panel`"
          :aria-labelledby="`${uid}-${t.id}`"
          :hidden="t.id !== at"
        >
          <div class="uv-fqac-head">
            <h3>{{ t.name }}</h3>
            <p :role="t.id === at ? 'status' : undefined">{{ searching ? `${counts[i]} of ${count(t.items.length)} match` : t.note }}</p>
          </div>
          <div class="uv-fqac-list" :hidden="!counts[i]">
            <details
              v-for="item in t.items"
              :key="item.id"
              :id="item.id"
              class="uv-fqac-item"
              :hidden="!matches(item, words)"
              :open="shown.includes(item.id)"
              @toggle="(e) => toggle(item.id, (e.currentTarget as HTMLDetailsElement).open)"
            >
              <summary>
                <h4><Marked :text="item.question" :words="words" /></h4>
                <i aria-hidden="true"></i>
              </summary>
              <div class="uv-fqac-answer">
                <p v-for="(p, n) in item.answer" :key="n">
                  <template v-for="(part, k) in p.split(/\[([^\]]+)\]/)" :key="k"
                    ><b v-if="k % 2"><Marked :text="part" :words="words" /></b><Marked v-else :text="part" :words="words"
                  /></template>
                </p>
              </div>
              <div class="uv-fqac-foot"><Vote v-if="onVote" :id="item.id" @vote="onVote" :reasons="reasons" /><CopyLink :id="item.id" /></div>
            </details>
          </div>
          <div v-if="!counts[i]" class="uv-fqac-miss">
            <h4>{{ elsewhere.length ? `Nothing about “${query.trim()}” in ${t.name}` : `We couldn't find an answer for “${query.trim()}”` }}</h4>
            <p>{{ elsewhere.length ? "It comes up in another topic." : (contact?.note ?? "Try a shorter word.") }}</p>
            <div>
              <button v-for="o in elsewhere" :key="o.id" type="button" @click="onClick(o)()">
                Show {{ counts[topics.indexOf(o)] }} in {{ o.name }}</button
              ><template v-if="!elsewhere.length"
                ><a v-if="contact" :href="contact.href">{{ contact.label }}</a
                ><button type="button" @click="clear">Clear search</button></template
              >
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
