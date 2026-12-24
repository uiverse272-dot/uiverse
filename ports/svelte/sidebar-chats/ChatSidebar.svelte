<script lang="ts">
  /**
   * Conversation sidebar. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <ChatSidebar {chats} current={id} onOpen={open} onPin={(id, pinned) => save(id, pinned)} onNew={start} />
   *
   * Searches as you type, groups by when, and pins what you come back to. It is a plain list of
   * buttons, so Tab and Enter do what they always do.
   */
  import { type Chat, PIN } from "./sidebar-chats";
  import "./sidebar-chats.css";

  let {
    chats,
    current,
    onOpen,
    onPin,
    onNew,
  }: {
    /** newest first; `when` is the heading each one goes under */
    chats: Chat[];
    current?: string;
    onOpen: (id: string) => void;
    onPin: (id: string, pinned: boolean) => void;
    onNew: () => void;
  } = $props();

  let query = $state("");
  const q = $derived(query.trim().toLowerCase());
  const found = $derived(chats.filter((c) => c.title.toLowerCase().includes(q)));
  const group = (c: Chat) => (c.pinned ? "Pinned" : c.when);
  const titles = $derived([...new Set(["Pinned", ...chats.map((c) => c.when)])]);
</script>

<aside class="uv-scht" aria-label="Conversations">
  <div class="uv-scht-top">
    <button type="button" class="uv-scht-new" onclick={onNew}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>New conversation
    </button>
    <div class="uv-scht-find">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l4 4" /></svg><input
        type="search"
        placeholder="Search"
        aria-label="Search conversations"
        value={query}
        oninput={(e) => (query = e.currentTarget.value)}
      />
    </div>
  </div>
  <div class="uv-scht-list">
    {#each titles as title}{const items = $derived(found.filter((c) => group(c) === title))}{#if items.length}<section>
          <h2>{title}</h2>
          <ul>
            {#each items as c (c.id)}<li>
                <button type="button" class="uv-scht-open" aria-current={c.id === current || undefined} onclick={() => onOpen(c.id)}>
                  {c.title}
                </button><button
                  type="button"
                  class="uv-scht-pin"
                  aria-label={`Pin ${c.title}`}
                  aria-pressed={!!c.pinned}
                  onclick={() => onPin(c.id, !c.pinned)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={PIN} /></svg>
                </button>
              </li>{/each}
          </ul>
        </section>{/if}{/each}
    <p class="uv-scht-none" role="status" hidden={found.length > 0}>
      {#if !found.length}{`Nothing about “${query.trim()}” yet.`}{/if}
    </p>
  </div>
</aside>
