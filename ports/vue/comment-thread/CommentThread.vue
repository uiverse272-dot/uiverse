<script setup lang="ts">
/**
 * Comment thread. Uiverse Originals, MIT: free to use and adapt. Vue 3.5, no dependencies.
 *
 *   <CommentThread :comments="comments" :people="['Hana', 'Teo']" :now="now" @send="(text, parentId) => api.add(text, parentId)" @like="…" @edit="…" @delete="…" @restore="…" />
 *
 * You own `comments`: update them inside each callback, before its promise resolves. Until then the
 * change is already on screen. If the promise rejects the change is taken back, the error's message is
 * shown, and what was typed stays. A deleted comment keeps its place with `deleted: true`, for its replies.
 */
import { computed, ref, shallowRef } from "vue";
import { type Comment, count, type Draft, type Patch, plural, type Props, reason, type Thread } from "./comment-thread";
import Box from "./Box.vue";
import Level from "./Level.vue";
import "./comment-thread.css";

const {
  comments,
  people = [],
  me = "You",
  placeholder = "Say something kind or useful",
  locale = "en",
  onSend,
  onLike,
  onEdit,
  onDelete,
  onRestore,
  now,
} = defineProps<Props>();

const newest = ref(false);
const drafts = shallowRef<Draft[]>([]);
const patches = shallowRef<Patch[]>([]);
let next = 0;

const discard = (d: Draft) => (drafts.value = drafts.value.filter((x) => x.key !== d.key));
/* a new comment, or one that failed and is tried again */
async function send({ key = ++next, text, parent }: Parameters<Thread["send"]>[0]) {
  const draft = { key, text, parent };
  discard(draft);
  drafts.value = [...drafts.value, draft];
  try {
    await onSend(text, parent);
    discard(draft);
  } catch (e) {
    drafts.value = drafts.value.map((x) => (x === draft ? { ...x, error: reason(e) } : x));
  }
}
async function patch(p: Patch, work: Promise<unknown>) {
  patches.value = [...patches.value, p];
  try {
    await work;
    return "";
  } catch (e) {
    return reason(e);
  } finally {
    patches.value = patches.value.filter((x) => x !== p);
  }
}
const patched = (list: Comment[]): Comment[] =>
  list.map((c) => ({ ...patches.value.reduce<Comment>((x, p) => (p.id === c.id ? { ...x, ...p.set } : x), c), replies: patched(c.replies ?? []) }));

const shown = computed(() => (patches.value.length ? patched(comments) : comments));
const total = computed(() => count(shown.value) + drafts.value.filter((d) => !d.error).length);
const thread = computed<Thread>(() => ({
  people,
  me,
  locale,
  newest: newest.value,
  drafts: drafts.value,
  send,
  discard,
  patch,
  now,
  onLike,
  onEdit,
  onDelete,
  onRestore,
}));
</script>

<template>
  <div class="uv-cthr">
    <div class="uv-cthr-top">
      <h2 aria-live="polite">{{ plural(total, "comment", "comments") }}</h2>
      <div role="group" aria-label="Sort comments">
        <button type="button" :aria-pressed="!newest" @click="newest = false">Best</button
        ><button type="button" :aria-pressed="newest" @click="newest = true">Newest</button>
      </div>
    </div>
    <Box
      label="Add a comment"
      action="Comment"
      :placeholder="placeholder"
      :people="people"
      @submit="
        (text) => {
          newest = true;
          void send({ text, parent: null });
        }
      "
    />
    <div class="uv-cthr-list"><Level :list="shown" :parent="null" :thread="thread" /></div>
  </div>
</template>
