<script lang="ts">
  import { flushSync, untrack } from "svelte";
  import { ago, type Comment, count, plural, type Thread } from "./comment-thread";
  import Box from "./Box.svelte";
  import Level from "./Level.svelte";
  import Picture from "./Picture.svelte";
  import Words from "./Words.svelte";
  import "./comment-thread.css";

  let { c, thread }: { c: Comment; thread: Thread } = $props();

  let el = $state<HTMLElement>();
  let queue: Promise<unknown> = Promise.resolve();
  let box = $state<"reply" | "edit" | null>(null);
  let text = $state(untrack(() => c.text));
  let folded = $state(false);
  let error = $state("");
  const replies = $derived(c.replies ?? []);
  const inside = $derived(count(replies));

  /* draws the change first, because the control that gets the focus may not exist yet */
  const then = (change: () => void, target: string) => {
    flushSync(change);
    el?.querySelector<HTMLElement>(`:scope > ${target}`)?.focus();
  };
  const act = (name: string) => `.uv-cthr-act [data-do="${name}"]`;
  const field = ".uv-cthr-box textarea";
  /* one after another, so a quick undo never overtakes the delete */
  function save(set: Partial<Comment>, work: () => Promise<unknown>) {
    const turn = queue.then(work);
    queue = turn.catch(() => {});
    error = "";
    return thread.patch({ id: c.id, set }, turn).then((message) => {
      error = message;
      return message;
    });
  }
  async function edit(next: string) {
    then(() => (box = null), act("edit"));
    if (next === c.text) return;
    if (!(await save({ text: next, edited: true }, () => thread.onEdit(c.id, next)))) return;
    /* it failed: open the editor again with what was typed, unless the reader has moved on */
    const here = el?.querySelector(`:scope > ${act("edit")}`) === document.activeElement;
    const open = () => {
      text = next;
      box = "edit";
    };
    if (here) then(open, field);
    else open();
  }
</script>

<article class="uv-cthr-c" bind:this={el} aria-label={c.deleted ? "Deleted comment" : `Comment by ${c.by}`}>
  <Picture name={c.deleted ? "" : c.by} />{#if inside && !folded}<button
      type="button"
      class="uv-cthr-line"
      aria-label={`Hide replies to ${c.deleted ? "deleted comment" : c.by}`}
      onclick={() => then(() => (folded = true), act("unfold"))}
    ></button>{/if}{#if !c.deleted}<div class="uv-cthr-who">
      <b>{c.by}</b>{#if c.note}<em>{c.note}</em>{/if}<time datetime={c.at.toISOString()}>
        {ago(c.at, thread.now, thread.locale)}{#if c.edited}{", edited"}{/if}
      </time>
    </div>{/if}{#if !c.deleted}{#if box === "edit"}<Box
        label="Edit comment"
        action="Save"
        initial={text}
        people={thread.people}
        onSubmit={edit}
        onCancel={() => {
          error = "";
          then(() => (box = null), act("edit"));
        }}
      />{:else}<p class="uv-cthr-txt" dir="auto"><Words text={c.text} people={thread.people} /></p>{/if}{/if}{#if !(box === "edit" && !c.deleted)}<div
      class="uv-cthr-act"
    >
      {#if c.deleted}<span class="uv-cthr-gone">
          Comment deleted. {#if c.mine}<button
              type="button"
              data-do="undo"
              onclick={() => {
                void save({ deleted: false }, () => thread.onRestore(c.id));
                then(() => {}, act("delete"));
              }}
            >
              Undo
            </button>{/if}
        </span>{:else}<button
          type="button"
          class="uv-cthr-like"
          aria-pressed={!!c.liked}
          aria-label={`Like, ${c.likes}`}
          onclick={() => save({ liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }, () => thread.onLike(c.id, !c.liked))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11Z" /></svg>{c.likes}
        </button><button
          type="button"
          data-do="reply"
          aria-expanded={box === "reply"}
          onclick={() => (box ? (box = null) : then(() => (box = "reply"), field))}
        >
          Reply
        </button>{#if c.mine}<button
            type="button"
            data-do="edit"
            onclick={() =>
              then(() => {
                text = c.text;
                box = "edit";
              }, field)}
          >
            Edit
          </button>{/if}{#if c.mine}<button
            type="button"
            data-do="delete"
            onclick={() => {
              void save({ deleted: true }, () => thread.onDelete(c.id));
              then(() => (box = null), act("undo"));
            }}
          >
            Delete
          </button>{/if}{/if}{#if folded && inside}<button
          type="button"
          data-do="unfold"
          onclick={() => then(() => (folded = false), ".uv-cthr-line")}
        >
          Show {plural(inside, "reply", "replies")}
        </button>{/if}
    </div>{/if}{#if error}<p class="uv-cthr-bad" role="alert">{error}</p>{/if}{#if box === "reply" && !c.deleted}<Box
      label={`Reply to ${c.by}`}
      action="Reply"
      placeholder="Write a reply"
      people={thread.people}
      onSubmit={(t) => {
        then(() => {
          box = null;
          folded = false;
        }, act("reply"));
        thread.send({ text: t, parent: c.id });
      }}
      onCancel={() => then(() => (box = null), act("reply"))}
    />{/if}
  <div hidden={folded}><Level list={replies} parent={c.id} {thread} /></div>
</article>
