<script lang="ts">
  import { type Comment, order, type Thread } from "./comment-thread";
  import Item from "./Item.svelte";
  import Picture from "./Picture.svelte";
  import Words from "./Words.svelte";
  import "./comment-thread.css";

  let { list, parent, thread }: { list: Comment[]; parent: string | null; thread: Thread } = $props();

  const toField = (e: MouseEvent) => (e.currentTarget as Element).closest(".uv-cthr")?.querySelector("textarea")?.focus();
</script>

{#snippet waiting()}{#each thread.drafts.filter((d) => d.parent === parent) as d (d.key)}<article class="uv-cthr-c uv-cthr-new">
      <Picture name={thread.me} />
      <div class="uv-cthr-who"><b>{thread.me}</b>{d.error ? "Not sent" : "Sending…"}</div>
      <p class="uv-cthr-txt" dir="auto"><Words text={d.text} people={thread.people} /></p>
      {#if d.error}<p class="uv-cthr-bad" role="alert">{d.error}</p>
        <div class="uv-cthr-act">
          <button
            type="button"
            onclick={(e) => {
              toField(e);
              thread.send(d);
            }}
          >
            Try again
          </button><button
            type="button"
            onclick={(e) => {
              toField(e);
              thread.discard(d);
            }}
          >
            Discard
          </button>
        </div>{/if}
    </article>{/each}{/snippet}

{#if thread.newest}{@render waiting()}{/if}{#each order(list, thread.newest) as c (c.id)}<Item
    {c}
    {thread}
  />{/each}{#if !thread.newest}{@render waiting()}{/if}
