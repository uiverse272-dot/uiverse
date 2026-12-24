<script setup lang="ts">
/**
 * Nav menu with no JavaScript. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <AnchorNav brand="Marrow" current="/new" :items="[{ label: 'New in', href: '/new' }, { label: 'Shelves', links: shelves }]" />
 *
 * The sliding highlight is a CSS anchor and the panels are the browser's own popovers, so all of it
 * works before your scripts load: Escape or a click outside closes a panel, and it flips when there
 * is no room. Browsers without CSS anchors get a plain highlight and a centred panel.
 */
import { useId } from "vue";
import { RichText, type Rich } from "./rich";
import type { NavItem } from "./types";
import "./anchor-nav.css";

const {
  brand,
  home = "/",
  items,
  current,
  label = "Main",
} = defineProps<{
  brand?: Rich;
  home?: string;
  items: NavItem[];
  /** the href of the page you're on */
  current?: string;
  /** names the menu for screen readers */
  label?: string;
}>();

const uid = useId();
const id = `uv-anav-${uid.replace(/\W/g, "")}`;
</script>

<template>
  <nav class="uv-anav" :aria-label="label">
    <div class="uv-anav-bar">
      <a class="uv-anav-brand" :href="home"
        ><slot name="brand"><RichText :of="brand" /></slot
      ></a>
      <ul class="uv-anav-menu">
        <template v-for="(it, i) in items" :key="it.label"
          ><li v-if="'href' in it">
            <a class="uv-anav-item" :href="it.href" :aria-current="it.href === current ? 'page' : undefined">{{ it.label }}</a>
          </li>
          <li v-else :style="{ '--_n': `--${id}-${i}` }">
            <button type="button" class="uv-anav-item" :popovertarget="`${id}-${i}`">{{ it.label }}</button>
            <div
              :id="`${id}-${i}`"
              popover="auto"
              class="uv-anav-panel"
              role="group"
              :aria-label="it.label"
              @click="(e) => (e.target as Element).closest('a') && (e.currentTarget as HTMLDivElement).hidePopover()"
            >
              <RichText v-if="'panel' in it" :of="it.panel" />
              <div v-else class="uv-anav-links">
                <a v-for="l in it.links" :key="l.href" :href="l.href"
                  ><RichText :of="l.icon" /><span
                    ><b>{{ l.label }}</b
                    ><small v-if="l.note">{{ l.note }}</small></span
                  ></a
                >
              </div>
            </div>
          </li></template
        >
      </ul>
    </div>
  </nav>
</template>
