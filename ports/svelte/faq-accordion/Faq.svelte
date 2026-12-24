<script lang="ts">
  /**
   * FAQ accordion. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <Faq title="Help with your care" topics={[{ id: "visits", name: "Visits", items: [{ id: "book", question: "How do I book?", answer: ["Choose [Book a visit]."] }] }]} />
   *
   * Search marks the words it finds and opens the answers they are in; the topic counts follow along.
   * `/page#book` opens that question. Answers are native details elements and every topic is in the
   * server's HTML, so without JavaScript the whole list is there to read.
   */
  import { flushSync, onMount, untrack } from "svelte";
  import { count, fold, type Question, type Topic, type VoteProps } from "./faq-accordion";
  import CopyLink from "./CopyLink.svelte";
  import Icon from "./Icon.svelte";
  import Marked from "./Marked.svelte";
  import Vote from "./Vote.svelte";
  import "./faq-accordion.css";

  let {
    title,
    intro,
    topics,
    open: given,
    onVote,
    reasons = ["Not clear", "Didn't answer my question", "Out of date"],
    contact,
    placeholder = "Search questions",
  }: {
    title: string;
    intro?: string;
    topics: Topic[];
    /** ids of the questions that start open; the first one by default */
    open?: string[];
    /** asks "Was this helpful?" under each answer; a rejection is shown there */
    onVote?: VoteProps["onVote"];
    /** offered after a No */
    reasons?: string[];
    /** the way to a person, beside the list and when nothing matches */
    contact?: { note: string; label: string; href: string };
    placeholder?: string;
  } = $props();

  const start = $derived(given ?? topics[0]?.items.slice(0, 1).map((i) => i.id) ?? []);
  const uid = $props.id();
  let input = $state<HTMLInputElement>();
  let tabs = $state<HTMLDivElement>();
  let at = $state(untrack(() => topics[0]?.id));
  let query = $state("");
  let open = $state.raw(untrack(() => start));
  let found = $state.raw<string[]>([]);
  const split = (text: string) => [...new Set(fold(text).split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length);
  const answerOf = (item: Question) => fold(item.answer.join(" ").replace(/[[\]]/g, ""));
  const matches = (item: Question, words: string[]) => words.every((w) => fold(item.question).includes(w) || answerOf(item).includes(w));
  const words = $derived(split(query));
  const searching = $derived(words.length > 0);
  const counts = $derived(topics.map((t) => t.items.filter((i) => matches(i, words)).length));
  const elsewhere = $derived(topics.filter((t, i) => t.id !== at && counts[i]));
  const shown = $derived(searching ? found : open);

  function search(text: string) {
    const next = split(text);
    query = text;
    found = topics
      .flatMap((t) => t.items)
      .filter((i) => matches(i, next) && (open.includes(i.id) || next.some((w) => answerOf(i).includes(w))))
      .map((i) => i.id);
  }
  const clear = () => {
    search("");
    input?.focus();
  };
  const toggle = (id: string, on: boolean) => {
    const flip = (ids: string[]) => (on === ids.includes(id) ? ids : on ? [...ids, id] : ids.filter((x) => x !== id));
    if (searching) found = flip(found);
    else open = flip(open);
  };

  /* a link to one question */
  $effect(() => {
    void topics;
    const follow = () => {
      const id = decodeURIComponent(location.hash.slice(1)),
        topic = topics.find((t) => t.items.some((i) => i.id === id));
      if (!topic) return;
      flushSync(() => {
        query = "";
        at = topic.id;
        open = open.includes(id) ? open : [...open, id];
      });
      document.getElementById(id)?.scrollIntoView();
    };
    const first = requestAnimationFrame(follow);
    addEventListener("hashchange", follow);
    return () => {
      cancelAnimationFrame(first);
      removeEventListener("hashchange", follow);
    };
  });
  onMount(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [contenteditable]"))
        return;
      e.preventDefault();
      input?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  function onTabKey(e: KeyboardEvent, i: number) {
    const n = topics.length,
      to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    at = topics[to].id;
    (tabs!.children[to] as HTMLElement).focus();
  }
</script>

<div class="uv-fqac">
  <div class="uv-fqac-in">
    <div class="uv-fqac-side">
      <div>
        <h2>{title}</h2>
        {#if intro}<p>{intro}</p>{/if}
      </div>
      <div class="uv-fqac-search" role="search">
        <Icon d="M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0ZM20 20l-4.400-4.400" /><input
          bind:this={input}
          type="search"
          aria-label={placeholder}
          {placeholder}
          autocomplete="off"
          spellcheck={false}
          value={query}
          oninput={(e) => search(e.currentTarget.value)}
          onkeydown={(e) => {
            if (e.key === "Escape" && query) {
              e.preventDefault();
              search("");
            }
          }}
        />{#if query}<button type="button" aria-label="Clear search" onclick={clear}>Clear</button>{:else}<kbd aria-hidden="true">/</kbd>{/if}
      </div>
      <div class="uv-fqac-tabs" role="tablist" aria-label="Topics" aria-orientation="vertical" bind:this={tabs}>
        {#each topics as t, i (t.id)}<button
            type="button"
            role="tab"
            id={`${uid}-${t.id}`}
            aria-controls={`${uid}-${t.id}-panel`}
            aria-selected={t.id === at}
            aria-label={`${t.name}, ${count(counts[i])}`}
            tabindex={t.id === at ? 0 : -1}
            onclick={() => (at = t.id)}
            onkeydown={(e) => onTabKey(e, i)}
          >
            {#if t.icon}<Icon d={t.icon} />{/if}<span>{t.name}</span><small>{counts[i]}</small>
          </button>{/each}
      </div>
      {#if contact}<div class="uv-fqac-more">
          <p>{contact.note}</p>
          <a href={contact.href}>{contact.label}</a>
        </div>{/if}
    </div>
    <div>
      {#each topics as t, i (t.id)}<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role --><section
          class="uv-fqac-topic"
          role="tabpanel"
          id={`${uid}-${t.id}-panel`}
          aria-labelledby={`${uid}-${t.id}`}
          hidden={t.id !== at}
        >
          <div class="uv-fqac-head">
            <h3>{t.name}</h3>
            <p role={t.id === at ? "status" : undefined}>{searching ? `${counts[i]} of ${count(t.items.length)} match` : t.note}</p>
          </div>
          <div class="uv-fqac-list" hidden={!counts[i]}>
            {#each t.items as item (item.id)}<details
                id={item.id}
                class="uv-fqac-item"
                hidden={!matches(item, words)}
                open={shown.includes(item.id)}
                ontoggle={(e) => toggle(item.id, e.currentTarget.open)}
              >
                <summary>
                  <h4><Marked text={item.question} {words} /></h4>
                  <i aria-hidden="true"></i>
                </summary>
                <div class="uv-fqac-answer">
                  {#each item.answer as p, n}<p>
                      {#each p.split(/\[([^\]]+)\]/) as part, k}{#if k % 2}<b><Marked text={part} {words} /></b>{:else}<Marked
                            text={part}
                            {words}
                          />{/if}{/each}
                    </p>{/each}
                </div>
                <div class="uv-fqac-foot">
                  {#if onVote}<Vote id={item.id} {onVote} {reasons} />{/if}<CopyLink id={item.id} />
                </div>
              </details>{/each}
          </div>
          {#if !counts[i]}<div class="uv-fqac-miss">
              <h4>{elsewhere.length ? `Nothing about “${query.trim()}” in ${t.name}` : `We couldn't find an answer for “${query.trim()}”`}</h4>
              <p>{elsewhere.length ? "It comes up in another topic." : (contact?.note ?? "Try a shorter word.")}</p>
              <div>
                {#each elsewhere as o (o.id)}<button
                    type="button"
                    onclick={() => {
                      at = o.id;
                      document.getElementById(`${uid}-${o.id}`)?.focus();
                    }}
                  >
                    Show {counts[topics.indexOf(o)]} in {o.name}
                  </button>{/each}{#if !elsewhere.length}{#if contact}<a href={contact.href}>{contact.label}</a>{/if}<button
                    type="button"
                    onclick={clear}
                  >
                    Clear search
                  </button>{/if}
              </div>
            </div>{/if}
        </section>{/each}
    </div>
  </div>
</div>
