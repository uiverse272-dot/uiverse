<script setup lang="ts">
/**
 * Product footer. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ProductFooter name="Plinth" line="Records for small museums." :columns="columns" :legal="legal" />
 *
 * The theme switch works in CSS alone, by setting color-scheme on the footer. Pass `onTheme` to
 * apply the choice to your whole page. It lays itself out by its own width, not the window's.
 */
import { useId } from "vue";
import { type Link, type Theme } from "./footer-product";
import "./footer-product.css";

const { name, line, columns, legal, status, note, onTheme } = defineProps<{
  name: string;
  line: string;
  columns: { title: string; links: Link[] }[];
  legal: Link[];
  status?: Link;
  note?: string;
  onTheme?: (theme: Theme) => void;
}>();

const id = useId();
</script>

<template>
  <footer class="uv-fpro">
    <div class="uv-fpro-in">
      <div class="uv-fpro-top">
        <div class="uv-fpro-about">
          <a class="uv-fpro-name" href="#top"
            ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v3H8zM9 6h6v11H9zM6 18h12v2H6zM3 21h18v2H3z" /></svg>{{ name }}</a
          >
          <p>{{ line }}</p>
          <a v-if="status" class="uv-fpro-state" :href="status.href">{{ status.label }}</a>
        </div>
        <nav v-for="(c, i) in columns" :key="c.title" :aria-labelledby="`${id}-${i}`">
          <h2 :id="`${id}-${i}`">{{ c.title }}</h2>
          <ul>
            <li v-for="l in c.links" :key="l.label">
              <a :href="l.href">{{ l.label }}</a>
            </li>
          </ul>
        </nav>
      </div>
      <div class="uv-fpro-end">
        <span v-if="note">{{ note }}</span>
        <ul>
          <li v-for="l in legal" :key="l.label">
            <a :href="l.href">{{ l.label }}</a>
          </li>
        </ul>
        <fieldset>
          <legend>Theme</legend>
          <label v-for="t in ['system', 'light', 'dark'] as const" :key="t"
            ><input type="radio" :name="`${id}-theme`" :value="t" :defaultChecked.prop="t === 'system'" @change="onTheme?.(t)" />{{
              t[0].toUpperCase() + t.slice(1)
            }}</label
          >
        </fieldset>
      </div>
    </div>
  </footer>
</template>
