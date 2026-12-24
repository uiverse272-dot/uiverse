<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from "vue";
import { ago, type Comment, count, plural, type Thread } from "./comment-thread";
import Box from "./Box.vue";
import Level from "./Level.vue";
import Picture from "./Picture.vue";
import Words from "./Words.vue";
import "./comment-thread.css";

const { c, thread } = defineProps<{ c: Comment; thread: Thread }>();

const el = useTemplateRef<HTMLElement>("el");
let queue: Promise<unknown> = Promise.resolve();
const box = ref<"reply" | "edit" | null>(null);
const text = ref(c.text);
const folded = ref(false);
const error = ref("");
const replies = computed(() => c.replies ?? []);
const inside = computed(() => count(replies.value));

/* draws the change first, because the control that gets the focus may not exist yet */
const then = async (change: () => void, target: string) => {
  change();
  await nextTick();
  el.value?.querySelector<HTMLElement>(`:scope > ${target}`)?.focus();
};
const act = (name: string) => `.uv-cthr-act [data-do="${name}"]`;
const field = ".uv-cthr-box textarea";
/* one after another, so a quick undo never overtakes the delete */
function save(set: Partial<Comment>, work: () => Promise<unknown>) {
  const turn = queue.then(work);
  queue = turn.catch(() => {});
  error.value = "";
  return thread.patch({ id: c.id, set }, turn).then((message) => {
    error.value = message;
    return message;
  });
}
async function edit(next: string) {
  then(() => (box.value = null), act("edit"));
  if (next === c.text) return;
  if (!(await save({ text: next, edited: true }, () => thread.onEdit(c.id, next)))) return;
  /* it failed: open the editor again with what was typed, unless the reader has moved on */
  const here = el.value?.querySelector(`:scope > ${act("edit")}`) === document.activeElement;
  const open = () => {
    text.value = next;
    box.value = "edit";
  };
  if (here) then(open, field);
  else open();
}
</script>

<template>
  <article class="uv-cthr-c" ref="el" :aria-label="c.deleted ? 'Deleted comment' : `Comment by ${c.by}`">
    <Picture :name="c.deleted ? '' : c.by" /><button
      v-if="inside && !folded"
      type="button"
      class="uv-cthr-line"
      :aria-label="`Hide replies to ${c.deleted ? 'deleted comment' : c.by}`"
      @click="then(() => (folded = true), act('unfold'))"
    ></button>
    <div v-if="!c.deleted" class="uv-cthr-who">
      <b>{{ c.by }}</b
      ><em v-if="c.note">{{ c.note }}</em
      ><time :datetime="c.at.toISOString()"
        >{{ ago(c.at, thread.now, thread.locale) }}<template v-if="c.edited">{{ ", edited" }}</template></time
      >
    </div>
    <template v-if="!c.deleted"
      ><Box
        v-if="box === 'edit'"
        label="Edit comment"
        action="Save"
        :initial="text"
        :people="thread.people"
        @submit="edit"
        @cancel="
          () => {
            error = '';
            then(() => (box = null), act('edit'));
          }
        " />
      <p v-else class="uv-cthr-txt" dir="auto"><Words :text="c.text" :people="thread.people" /></p
    ></template>
    <div v-if="!(box === 'edit' && !c.deleted)" class="uv-cthr-act">
      <span v-if="c.deleted" class="uv-cthr-gone"
        >Comment deleted.
        <button
          v-if="c.mine"
          type="button"
          data-do="undo"
          @click="
            () => {
              void save({ deleted: false }, () => thread.onRestore(c.id));
              then(() => {}, act('delete'));
            }
          "
        >
          Undo
        </button></span
      ><template v-else
        ><button
          type="button"
          class="uv-cthr-like"
          :aria-pressed="!!c.liked"
          :aria-label="`Like, ${c.likes}`"
          @click="save({ liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }, () => thread.onLike(c.id, !c.liked))"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11Z" /></svg
          >{{ c.likes }}</button
        ><button
          type="button"
          data-do="reply"
          :aria-expanded="box === 'reply'"
          @click="() => (box ? (box = null) : then(() => (box = 'reply'), field))"
        >
          Reply</button
        ><button
          v-if="c.mine"
          type="button"
          data-do="edit"
          @click="
            then(() => {
              text = c.text;
              box = 'edit';
            }, field)
          "
        >
          Edit</button
        ><button
          v-if="c.mine"
          type="button"
          data-do="delete"
          @click="
            () => {
              void save({ deleted: true }, () => thread.onDelete(c.id));
              then(() => (box = null), act('undo'));
            }
          "
        >
          Delete
        </button></template
      ><button v-if="folded && inside" type="button" data-do="unfold" @click="then(() => (folded = false), '.uv-cthr-line')">
        Show {{ plural(inside, "reply", "replies") }}
      </button>
    </div>
    <p v-if="error" class="uv-cthr-bad" role="alert">{{ error }}</p>
    <Box
      v-if="box === 'reply' && !c.deleted"
      :label="`Reply to ${c.by}`"
      action="Reply"
      placeholder="Write a reply"
      :people="thread.people"
      @submit="
        (t) => {
          then(() => {
            box = null;
            folded = false;
          }, act('reply'));
          thread.send({ text: t, parent: c.id });
        }
      "
      @cancel="then(() => (box = null), act('reply'))"
    />
    <div :hidden="folded"><Level :list="replies" :parent="c.id" :thread="thread" /></div>
  </article>
</template>
