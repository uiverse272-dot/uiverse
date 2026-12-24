<script setup lang="ts">
/**
 * FAQ as a chat. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <FaqChat title="Ask Biscuit" hello="Hi! What's wrong?" :items="[{ question: '…', answer: '…' }]" />
 *
 * Tap a question and the answer comes back as a message. There's no bot behind it: every answer is
 * one you wrote. Answers are announced to screen readers as they arrive.
 */
import { ref, shallowRef, useTemplateRef } from "vue";
import { RichText, type Rich } from "./rich";
import { useEffect } from "./effect";
import "./faq-chat.css";

const {
  title,
  intro,
  hello,
  items,
  picture,
  wait = 700,
} = defineProps<{
  title: string;
  intro: string;
  /** the first message */
  hello: string;
  items: { question: string; answer: string }[];
  picture?: Rich;
  /** how long the answer "types", in milliseconds */
  wait?: number;
}>();

const asked = shallowRef<number[]>([]);
const typing = ref(false);
const log = useTemplateRef<HTMLDivElement>("log");
useEffect(() => {
  if (!typing.value) return;
  const id = setTimeout(() => (typing.value = false), wait);
  return () => clearTimeout(id);
}, [typing, () => wait]);
useEffect(() => {
  log.value!.scrollTop = log.value!.scrollHeight;
}, [asked, typing]);

const onClick = (i: number) => () => {
  if (typing.value) return;
  asked.value = [...asked.value, i];
  typing.value = true;
};
</script>

<template>
  <section class="uv-fqch">
    <div class="uv-fqch-in">
      <div class="uv-fqch-intro">
        <div>
          <h2>{{ title }}</h2>
          <p>{{ intro }}</p>
        </div>
        <slot name="picture"><RichText :of="picture" /></slot>
      </div>
      <div class="uv-fqch-phone">
        <div class="uv-fqch-log" role="log" aria-label="Answers" :tabindex="0" ref="log">
          <p data-from="us">{{ hello }}</p>
          <div v-for="(i, n) in asked" :key="i" style="display: contents">
            <p data-from="you">{{ items[i].question }}</p>
            <div v-if="typing && n === asked.length - 1" class="uv-fqch-dots" aria-hidden="true"><i></i><i></i><i></i></div>
            <p v-else data-from="us">{{ items[i].answer }}</p>
          </div>
        </div>
        <div class="uv-fqch-ask">
          <h3>Pick a question</h3>
          <div>
            <button v-for="(x, i) in items" :key="x.question" type="button" :disabled="asked.includes(i)" @click="onClick(i)()">
              {{ x.question }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
