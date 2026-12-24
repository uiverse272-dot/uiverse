<script setup lang="ts">
/**
 * Receipt footer. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ReceiptFooter shop="Halfpast" title="Thank you. Come again." :groups="groups" :total="…" />
 *
 * The site's links, printed as a till receipt. It feeds out of the slot once, the first time it
 * is drawn, and with reduced motion it is simply there.
 */
import { type Line } from "./footer-receipt";
import { RichText, type Rich } from "./rich";
import "./footer-receipt.css";

const { shop, address, title, actions, groups, total, note } = defineProps<{
  shop: string;
  address?: Rich;
  /** a line break in it is kept */
  title: string;
  /** the first is drawn as a button */
  actions: { label: string; href: string }[];
  groups: { title: string; lines: Line[] }[];
  total: [label: string, value: string];
  note: string;
}>();
</script>

<template>
  <footer class="uv-frec">
    <div class="uv-frec-in">
      <div class="uv-frec-say">
        <h2>{{ title }}</h2>
        <div class="uv-frec-act">
          <a v-for="a in actions" :key="a.label" :href="a.href">{{ a.label }}</a>
        </div>
      </div>
      <div class="uv-frec-slot">
        <div class="uv-frec-paper">
          <header>
            <b>{{ shop }}</b
            ><slot name="address"><RichText :of="address" /></slot>
          </header>
          <section v-for="g in groups" :key="g.title">
            <h3>{{ g.title }}</h3>
            <ul>
              <li v-for="l in g.lines" :key="l.label">
                <a :href="l.href"
                  ><span>{{ l.label }}</span
                  ><span>{{ l.note }}</span></a
                >
              </li>
            </ul>
          </section>
          <p class="uv-frec-total">
            <span>{{ total[0] }}</span
            ><span>{{ total[1] }}</span>
          </p>
          <div class="uv-frec-bars" aria-hidden="true"></div>
          <small>{{ note }}</small>
        </div>
      </div>
    </div>
  </footer>
</template>
