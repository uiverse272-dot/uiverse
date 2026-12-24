<script setup lang="ts">
/**
 * Workspace sidebar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <WorkspaceSidebar name="Fieldwork" :groups="groups" current="/orders" :user="user" />
 *
 * Folds to a rail of icons, and starts folded on a phone. The folding is a checkbox and CSS, so it
 * works before your scripts load; labels stay readable to screen readers when folded.
 */
import { RichText } from "./rich";
import type { SidebarItem } from "./types";
import "./sidebar-workspace.css";

const {
  name,
  groups,
  current,
  user,
  folded = false,
} = defineProps<{
  name: string;
  groups: { title: string; items: SidebarItem[] }[];
  /** the href of the page you're on */
  current: string;
  user: { name: string; note: string };
  folded?: boolean;
}>();
</script>

<template>
  <aside class="uv-swrk" :aria-label="name">
    <header>
      <span class="uv-swrk-mark" aria-hidden="true">{{ name[0] }}</span
      ><b>{{ name }}</b
      ><label title="Fold or unfold the sidebar"
        ><input type="checkbox" aria-label="Fold or unfold the sidebar" :defaultChecked.prop="folded" /><svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" /></svg
      ></label>
    </header>
    <nav aria-label="Main">
      <details v-for="g in groups" :key="g.title" open>
        <summary>{{ g.title }}</summary>
        <ul>
          <li v-for="it in g.items" :key="it.href">
            <a :href="it.href" :title="it.label" :aria-current="it.href === current ? 'page' : undefined"
              ><RichText :of="it.icon" /><span>{{ it.label }}</span
              ><em v-if="it.count">{{ it.count }}</em></a
            >
          </li>
        </ul>
      </details>
    </nav>
    <footer>
      <i aria-hidden="true">{{
        user.name
          .split(" ")
          .map((w) => w[0])
          .join("")
      }}</i>
      <div>
        {{ user.name }}<small>{{ user.note }}</small>
      </div>
    </footer>
  </aside>
</template>
