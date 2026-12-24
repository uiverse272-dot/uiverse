<script lang="ts">
  /**
   * Comment thread. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <CommentThread {comments} people={["Hana", "Teo"]} {now} onSend={(text, parentId) => api.add(text, parentId)} onLike={…} onEdit={…} onDelete={…} onRestore={…} />
   *
   * You own `comments`: update them inside each callback, before its promise resolves. Until then the
   * change is already on screen. If the promise rejects the change is taken back, the error's message is
   * shown, and what was typed stays. A deleted comment keeps its place with `deleted: true`, for its replies.
   */
  import { type Comment, count, type Draft, type Patch, plural, type Props, reason, type Thread } from "./comment-thread";
  import Box from "./Box.svelte";
  import Level from "./Level.svelte";
  import "./comment-thread.css";

  let {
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
  }: Props = $props();

  let newest = $state(false);
  let drafts = $state.raw<Draft[]>([]);
  let patches = $state.raw<Patch[]>([]);
  let next = 0;

  const discard = (d: Draft) => (drafts = drafts.filter((x) => x.key !== d.key));
  /* a new comment, or one that failed and is tried again */
  async function send({ key = ++next, text, parent }: Parameters<Thread["send"]>[0]) {
    const draft = { key, text, parent };
    discard(draft);
    drafts = [...drafts, draft];
    try {
      await onSend(text, parent);
      discard(draft);
    } catch (e) {
      drafts = drafts.map((x) => (x === draft ? { ...x, error: reason(e) } : x));
    }
  }
  async function patch(p: Patch, work: Promise<unknown>) {
    patches = [...patches, p];
    try {
      await work;
      return "";
    } catch (e) {
      return reason(e);
    } finally {
      patches = patches.filter((x) => x !== p);
    }
  }
  const patched = (list: Comment[]): Comment[] =>
    list.map((c) => ({ ...patches.reduce<Comment>((x, p) => (p.id === c.id ? { ...x, ...p.set } : x), c), replies: patched(c.replies ?? []) }));

  const shown = $derived(patches.length ? patched(comments) : comments);
  const total = $derived(count(shown) + drafts.filter((d) => !d.error).length);
  const thread: Thread = $derived({ people, me, locale, newest, drafts, send, discard, patch, now, onLike, onEdit, onDelete, onRestore });
</script>

<div class="uv-cthr">
  <div class="uv-cthr-top">
    <h2 aria-live="polite">{plural(total, "comment", "comments")}</h2>
    <div role="group" aria-label="Sort comments">
      <button type="button" aria-pressed={!newest} onclick={() => (newest = false)}>Best</button><button
        type="button"
        aria-pressed={newest}
        onclick={() => (newest = true)}
      >
        Newest
      </button>
    </div>
  </div>
  <Box
    label="Add a comment"
    action="Comment"
    {placeholder}
    {people}
    onSubmit={(text) => {
      newest = true;
      void send({ text, parent: null });
    }}
  />
  <div class="uv-cthr-list"><Level list={shown} parent={null} {thread} /></div>
</div>
