<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { type Chat } from "./sidebar-chats";
import ChatSidebar from "./ChatSidebar.vue";
import "./sidebar-chats.css";

const START: Chat[] = [
  { id: "a", title: "Knitting pattern for a stubborn cat", when: "Today" },
  { id: "b", title: "Why does my sourdough smell of pears", when: "Today" },
  { id: "c", title: "Letter to the landlord about the boiler", when: "Today", pinned: true },
  { id: "d", title: "Three days in Tbilisi with a toddler", when: "Yesterday" },
  { id: "e", title: "Explain tides to a seven year old", when: "Yesterday" },
  { id: "f", title: "Wedding toast, but shorter", when: "Last week" },
  { id: "g", title: "Is this mushroom a chanterelle", when: "Last week" },
  { id: "h", title: "Budget for a second-hand van", when: "Last week" },
];

const chats = shallowRef(START);
const current = ref("b");
</script>

<template>
  <div
    style="
      display: flex;
      flex-wrap: wrap;
      height: 100vh;
      min-height: 480px;
      overflow: hidden;
      background: #131216;
      color: #ebe8e2;
      font:
        16px/1.5 &quot;Helvetica Neue&quot;,
        Helvetica,
        Arial,
        system-ui,
        sans-serif;
    "
  >
    <ChatSidebar
      :chats="chats"
      :current="current"
      @open="(next) => (current = next)"
      @new="current = ''"
      @pin="(id, pinned) => (chats = chats.map((c) => (c.id === id ? { ...c, pinned } : c)))"
    />
    <main style="flex: 1 1 280px; display: grid; place-items: center; padding: 32px; text-align: center">
      <h1 style="max-width: 16ch; margin: 0; font-size: 30px; font-weight: 600; line-height: 1.2; letter-spacing: -0.02em">
        {{ chats.find((c) => c.id === current)?.title ?? "What's on your mind?" }}
      </h1>
    </main>
  </div>
</template>
