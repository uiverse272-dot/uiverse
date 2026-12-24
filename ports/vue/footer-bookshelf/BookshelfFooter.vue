<script setup lang="ts">
/**
 * Bookshelf footer, right to left. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <BookshelfFooter name="دار الورّاق" :shelves="[{ title: 'اقرأ', books: [{ label: 'كتب جديدة', href: '/new' }] }]" />
 *
 * Every link is a book. Spines take their colour, height and width from their place on the shelf,
 * so any list of links makes a believable shelf. Hovering or focusing one pulls it out.
 */
import { type Link } from "./footer-bookshelf";
import "./footer-bookshelf.css";

const { name, line, shelves, contact, note } = defineProps<{
  name: string;
  line: string;
  /** up to five short links on each */
  shelves: { title: string; books: Link[] }[];
  contact: Link;
  note: string;
}>();
</script>

<template>
  <footer class="uv-fbks" dir="rtl" lang="ar">
    <div class="uv-fbks-in">
      <div class="uv-fbks-head">
        <h2>{{ name }}</h2>
        <p>{{ line }}</p>
      </div>
      <div class="uv-fbks-row">
        <nav v-for="s in shelves" :key="s.title" :aria-label="s.title">
          <ul>
            <li v-for="b in s.books" :key="b.label">
              <a :href="b.href">{{ b.label }}</a>
            </li>
          </ul>
          <h3 aria-hidden="true">{{ s.title }}</h3>
        </nav>
      </div>
      <div class="uv-fbks-end">
        <span>{{ note }}</span
        ><a :href="contact.href">{{ contact.label }}</a>
      </div>
    </div>
  </footer>
</template>
