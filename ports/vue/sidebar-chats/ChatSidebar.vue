<script setup lang="ts">
/**
 * Conversation sidebar. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <ChatSidebar :chats="chats" :current="id" @open="open" @pin="(id, pinned) => save(id, pinned)" @new="start" />
 *
 * Searches as you type, groups by when, and pins what you come back to. It is a plain list of
 * buttons, so Tab and Enter do what they always do.
 */
import { computed, ref } from "vue";
import { type Chat, PIN } from "./sidebar-chats";
import "./sidebar-chats.css";

const { chats, current, onOpen, onPin, onNew } = defineProps<{
  /** newest first; `when` is the heading each one goes under */
  chats: Chat[];
  current?: string;
  onOpen: (id: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onNew: () => void;
}>();

const query = ref("");
const q = computed(() => query.value.trim().toLowerCase());
const found = computed(() => chats.filter((c) => c.title.toLowerCase().includes(q.value)));
const group = (c: Chat) => (c.pinned ? "Pinned" : c.when);
const titles = computed(() => [...new Set(["Pinned", ...chats.map((c) => c.when)])]);
</script>

<template>
  <aside class="uv-scht" aria-label="Conversations">
    <div class="uv-scht-top">
      <button type="button" class="uv-scht-new" @click="onNew">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>New conversation
      </button>
      <div class="uv-scht-find">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l4 4" /></svg
        ><input
          type="search"
          placeholder="Search"
          aria-label="Search conversations"
          :value="query"
          @input="(e) => (query = (e.target as HTMLInputElement).value)"
        />
      </div>
    </div>
    <div class="uv-scht-list">
      <template v-for="title in titles"
        ><section v-if="found.filter((c) => group(c) === title).length">
          <h2>{{ title }}</h2>
          <ul>
            <li v-for="c in found.filter((c) => group(c) === title)" :key="c.id">
              <button type="button" class="uv-scht-open" :aria-current="c.id === current || undefined" @click="onOpen(c.id)">{{ c.title }}</button
              ><button type="button" class="uv-scht-pin" :aria-label="`Pin ${c.title}`" :aria-pressed="!!c.pinned" @click="onPin(c.id, !c.pinned)">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="PIN" /></svg>
              </button>
            </li>
          </ul></section
      ></template>
      <p class="uv-scht-none" role="status" :hidden="found.length > 0">
        <template v-if="!found.length">{{ `Nothing about “${query.trim()}” yet.` }}</template>
      </p>
    </div>
  </aside>
</template>
