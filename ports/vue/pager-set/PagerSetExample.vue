<script setup lang="ts">
import { computed, ref } from "vue";
import LoadMore from "./LoadMore.vue";
import PageJump from "./PageJump.vue";
import PageScrubber from "./PageScrubber.vue";
import Pagination from "./Pagination.vue";
import "./pager-set.css";

const PER = 5;
const letters = Array.from(
  { length: 118 },
  (_, i) =>
    [
      "To Harriet, from the lighthouse",
      "On the matter of the missing boat",
      "A recipe, with corrections",
      "Notes on the comet",
      "Regarding the piano",
      "Directions to the summer house",
    ][(i * 7) % 6],
);

const page = ref(6);
const shown = ref(30);
const pages = Math.ceil(letters.length / PER);
const start = computed(() => (page.value - 1) * PER);
</script>

<template>
  <div
    style="
      display: grid;
      gap: 14px;
      max-width: 680px;
      padding: 24px;
      background: #f3f1ea;
      color: #1c1a17;
      font:
        16px/1.4 &quot;Iowan Old Style&quot;,
        Palatino,
        Georgia,
        serif;
    "
  >
    <h2 style="margin: 0; font-size: 27px; font-weight: 600; border-bottom: 3px double">The letters archive</h2>
    <ol :start="start + 1" style="margin: 0; padding-inline-start: 44px; line-height: 2; list-style: decimal">
      <li v-for="(l, i) in letters.slice(start, start + PER)" :key="start + i">{{ l }}</li>
    </ol>
    <Pagination :page="page" :pages="pages" @change="(next) => (page = next)" /><PageJump
      :page="page"
      :pages="pages"
      @change="(next) => (page = next)"
    /><PageScrubber :page="page" :pages="pages" @change="(next) => (page = next)" /><LoadMore
      :shown="shown"
      :total="letters.length"
      @more="shown = Math.min(letters.length, shown + PER)"
      label="Load 5 more"
    />
  </div>
</template>
