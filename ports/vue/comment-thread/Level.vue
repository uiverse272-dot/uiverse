<script setup lang="ts">
import { h } from "vue";
import { type Comment, order, type Thread } from "./comment-thread";
import { RichText } from "./rich";
import Item from "./Item.vue";
import Picture from "./Picture.vue";
import Words from "./Words.vue";
import "./comment-thread.css";

const { list, parent, thread } = defineProps<{ list: Comment[]; parent: string | null; thread: Thread }>();

const toField = (e: MouseEvent) => (e.currentTarget as Element).closest(".uv-cthr")?.querySelector("textarea")?.focus();
const waiting = () =>
  thread.drafts
    .filter((d) => d.parent === parent)
    .map((d) =>
      h("article", { key: d.key, class: "uv-cthr-c uv-cthr-new" }, [
        h(Picture, { name: thread.me }),
        h("div", { class: "uv-cthr-who" }, [h("b", [thread.me]), d.error ? "Not sent" : "Sending…"]),
        h("p", { class: "uv-cthr-txt", dir: "auto" }, [h(Words, { text: d.text, people: thread.people })]),
        d.error
          ? [
              h("p", { class: "uv-cthr-bad", role: "alert" }, [d.error]),
              h("div", { class: "uv-cthr-act" }, [
                h(
                  "button",
                  {
                    type: "button",
                    onClick: (e: MouseEvent) => {
                      toField(e);
                      thread.send(d);
                    },
                  },
                  "Try again",
                ),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: (e: MouseEvent) => {
                      toField(e);
                      thread.discard(d);
                    },
                  },
                  "Discard",
                ),
              ]),
            ]
          : null,
      ]),
    );
</script>

<template>
  <RichText v-if="thread.newest" :of="waiting" /><Item v-for="c in order(list, thread.newest)" :key="c.id" :c="c" :thread="thread" /><RichText
    v-if="!thread.newest"
    :of="waiting"
  />
</template>
