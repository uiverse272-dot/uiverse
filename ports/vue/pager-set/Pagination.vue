<script setup lang="ts">
/**
 * Pagination set. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <Pagination :page="page" :pages="24" @change="(v) => (page = v)" />
 *   <PageJump :page="page" :pages="24" @change="(v) => (page = v)" />
 *   <PageScrubber :page="page" :pages="24" @change="(v) => (page = v)" />
 *   <LoadMore :shown="30" :total="118" @more="load" />
 *
 * Pages count from 1. Set --uv-accent on a parent to recolour them.
 */
import { pageList, type PagerProps } from "./pager-set";
import Arrow from "./Arrow.vue";
import "./pager-set.css";

const { page, pages, onChange, near = 1 } = defineProps<PagerProps & { /** neighbours on each side of the page */ near?: number }>();
</script>

<template>
  <nav class="uv-pager" aria-label="Pages">
    <Arrow :page="page" :pages="pages" @change="onChange" :by="-1" /><template
      v-for="(n, i) in pageList(page, pages, near)"
      :key="n === 'gap' ? `gap${i}` : n"
      ><i v-if="n === 'gap'">…</i
      ><button v-else type="button" :aria-label="`Page ${n}`" :aria-current="n === page ? 'page' : undefined" @click="onChange(n)">
        {{ n }}
      </button></template
    ><Arrow :page="page" :pages="pages" @change="onChange" :by="1" />
  </nav>
</template>
