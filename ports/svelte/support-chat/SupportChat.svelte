<script lang="ts">
  /**
   * Support chat. Uiverse Originals, MIT: free to use and adapt. Svelte 5.56 or newer, no dependencies.
   *
   *   <SupportChat title="Harbor Help" {agent} {messages} {typing} starters={["I've lost my card"]} onSend={(text, file) => api.send(text, file)} />
   *
   * You own `messages`: add the sent one inside `onSend`, before its promise resolves, and add answers when
   * they arrive. A message is on screen from the moment it is sent; if the promise rejects it stays there with
   * the error's message and a way to try again. Answers that arrive while the panel is shut are counted on
   * the button. The widget is fixed to the corner of the window, or of the nearest box with `contain: layout`.
   */
  import { flushSync, untrack } from "svelte";
  import { arrow, back, bubble, clip, cross, down, type Draft, moods, page, reason, size, wave } from "./support-chat";
  import RichText from "./RichText.svelte";
  import type { Rich } from "./rich";
  import type { ChatMessage } from "./types";
  import Attached from "./Attached.svelte";
  import Icon from "./Icon.svelte";
  import Picture from "./Picture.svelte";
  import "./support-chat.css";

  let {
    title,
    greeting = "Hello.",
    question = "What can we help you with?",
    intro,
    starters = [],
    agent,
    messages,
    typing = false,
    replies = [],
    onSend,
    ended = false,
    onEnd,
    onRate,
    onRestart,
    footnote,
    accept = "image/*,.pdf",
    maxFileSize = 10e6,
    day,
  }: {
    title: string;
    greeting?: string;
    question?: string;
    /** who is there and how fast they answer */
    intro?: Rich;
    /** first messages to pick from */
    starters?: string[];
    /** who is answering now; change it when a person takes over */
    agent: { name: string; note?: string };
    messages: ChatMessage[];
    typing?: boolean;
    /** answers to pick from, under the last message */
    replies?: string[];
    onSend: (text: string, file?: File) => Promise<unknown>;
    ended?: boolean;
    /** leave it out to hide the End button */
    onEnd?: () => Promise<unknown>;
    /** 1 to 5; leave it out to skip the rating */
    onRate?: (score: number, comment: string) => Promise<unknown>;
    /** clears `messages` and `ended` */
    onRestart?: () => void;
    footnote?: string;
    accept?: string;
    /** in bytes */
    maxFileSize?: number;
    /** the line above the first message */
    day?: string;
  } = $props();

  const id = $props.id();
  let root = $state<HTMLDivElement>();
  let thread = $state<HTMLDivElement>();
  let picker = $state<HTMLInputElement>();
  let next = 0;
  let follow = true;
  let open = $state(false);
  let home = $state(untrack(() => !messages.length));
  let seen = $state(untrack(() => messages.length));
  let drafts = $state.raw<Draft[]>([]);
  let text = $state("");
  let file = $state.raw<File>();
  let error = $state("");
  let asking = $state(false);
  let busy = $state(false);
  let score = $state(0);
  let comment = $state("");
  let rated = $state(false);

  const visible = $derived(open && !home);
  const missed = $derived(visible ? [] : messages.slice(seen).filter((m) => m.from !== "me" && m.from !== "note"));
  const last = $derived(messages.filter((m) => m.from !== "note").at(-1));
  const says = (m: ChatMessage) => m.text ?? m.file?.name ?? "New message";
  /* for the effect below: it runs only when this really changes */
  const repliesLength = $derived(replies.length);

  $effect(() => {
    void [messages, drafts, typing, repliesLength, ended];
    const el = thread;
    if (el && visible && follow) el.scrollTop = el.scrollHeight;
  });

  /* the field may only exist after the change is drawn */
  function show(change: () => void, target = "textarea") {
    flushSync(change);
    root?.querySelector<HTMLElement>(`.uv-sup-panel ${target}`)?.focus({ preventScroll: true });
  }
  function shut() {
    open = false;
    if (!home) seen = messages.length;
    root?.querySelector<HTMLElement>(".uv-sup-launch")?.focus();
  }
  function toHome() {
    seen = messages.length;
    show(() => (home = true));
  }
  const drop = (d: Draft) => (drafts = drafts.filter((x) => x.key !== d.key));
  async function send(words: string, attached?: File, key = ++next) {
    const draft: Draft = { key, text: words, file: attached };
    follow = true;
    drop(draft);
    drafts = [...drafts, draft];
    try {
      await onSend(words, attached);
      drop(draft);
    } catch (e) {
      drafts = drafts.map((x) => (x === draft ? { ...x, error: reason(e) } : x));
    }
  }
  function submit(e?: SubmitEvent) {
    e?.preventDefault();
    const words = text.trim();
    if (!words && !file) return;
    void send(words, file);
    show(() => {
      text = "";
      file = undefined;
      error = "";
      home = false;
    });
  }
  const say = (words: string) => {
    void send(words);
    show(() => (home = false));
  };
  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  }
  function pick(f?: File) {
    if (!f) return;
    if (f.size > maxFileSize) {
      error = `${f.name} is ${size(f.size)}. The limit is ${size(maxFileSize)}.`;
      return;
    }
    error = "";
    show(() => (file = f));
  }
  async function attempt(work: () => Promise<unknown>, then: () => void) {
    busy = true;
    error = "";
    try {
      await work();
      then();
      thread?.focus();
    } catch (e) {
      error = reason(e);
    }
    busy = false;
  }

  const groups = $derived.by(() => {
    const groups: ChatMessage[][] = [];
    for (const m of messages) {
      const g = groups.at(-1);
      if (g && g[0].from === m.from && m.from !== "note") g.push(m);
      else groups.push([m]);
    }
    return groups;
  });
  const mine = $derived(messages.filter((m) => m.from === "me").at(-1));
</script>

{#snippet field(label: string, placeholder: string, extra?: Rich)}<form class="uv-sup-field" onsubmit={submit}>
    <textarea rows={1} aria-label={label} {placeholder} value={text} oninput={(e) => (text = e.currentTarget.value)} onkeydown={onKeyDown}
    ></textarea><RichText of={extra} /><button class="uv-sup-ic uv-sup-send" aria-label="Send" disabled={!text.trim() && !file}>
      <Icon d={arrow} />
    </button>
  </form>{/snippet}

{#snippet alert()}{#if error}<p class="uv-sup-bad" role="alert">{error}</p>{/if}{/snippet}

<div class="uv-sup" bind:this={root}>
  <!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
  <section
    id={`${id}-panel`}
    class="uv-sup-panel"
    data-open={open || undefined}
    role="dialog"
    aria-label={title}
    onkeydown={(e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (asking) show(() => (asking = false));
        else shut();
      }
    }}
  >
    {#if home}<div class="uv-sup-hero">
        <svg viewBox="0 0 380 46" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 16${wave}M0 32${wave}M0 46${wave}`} /></svg>
        <div>
          <span style="flex: 1">{title}</span><button type="button" class="uv-sup-ic" aria-label="Close" onclick={shut}><Icon d={cross} /></button>
        </div>
        <h2>{greeting}<span>{question}</span></h2>
        {#if intro}<p><RichText of={intro} /></p>{/if}
      </div>
      <div class="uv-sup-home">
        {#if !ended}{@render field("Start a conversation", "Tell us in your own words")}{/if}{#if !(ended || last)}<div
            class="uv-sup-chips"
            role="group"
            aria-label="Start with"
          >
            {#each starters as s (s)}<button type="button" onclick={() => say(s)}>{s}</button>{/each}
          </div>{/if}{#if last}<button
            type="button"
            class="uv-sup-last"
            onclick={() => show(() => (home = false), ended ? ".uv-sup-chat" : "textarea")}
          >
            <Picture name={last.from === "me" ? "You" : last.from} /><span>
              <b>
                {last.from === "me" ? "Your conversation" : last.from}{#if missed.length}{`, ${missed.length} new`}{/if}
              </b><small>{says(last)}</small>
            </span>
          </button>{/if}
      </div>{:else}<div class="uv-sup-bar">
        <button type="button" class="uv-sup-ic" aria-label="Back" onclick={toHome}><Icon d={back} /></button><Picture name={agent.name} />
        <div class="uv-sup-who">
          <b>{agent.name}</b>{#if agent.note}<small>{agent.note}</small>{/if}
        </div>
        {#if onEnd && !ended}<button
            type="button"
            class="uv-sup-ic"
            style="width: auto; padding: 0 10px"
            onclick={() => show(() => (asking = true), "[data-keep]")}
          >
            End
          </button>{/if}<button type="button" class="uv-sup-ic" aria-label="Minimise" onclick={shut}><Icon d="M6 12h12" /></button>
      </div>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        class="uv-sup-chat"
        bind:this={thread}
        role="log"
        aria-label="Conversation"
        tabindex={0}
        onscroll={(e) => {
          const t = e.currentTarget;
          follow = t.scrollHeight - t.scrollTop - t.clientHeight < 80;
        }}
      >
        {#if day}<p class="uv-sup-day">{day}</p>{/if}{#each groups as g (g[0].id)}{const me = $derived(
            g[0].from === "me",
          )}{#if g[0].from === "note"}<p class="uv-sup-sys"><span>{g[0].text}</span></p>{:else}<div class="uv-sup-grp" data-me={me || undefined}>
              {#if !me}<Picture name={g[0].from} /><small><b>{g[0].from}</b> · {g[0].time}</small>{/if}{#each g as m (m.id)}{#if m.text || m.file}<div
                    class="uv-sup-bub"
                    dir="auto"
                  >
                    {#if m.file}<Attached name={m.file.name} bytes={m.file.size} />{/if}{m.text}
                  </div>{/if}{#if m.content}<div style="width: 100%"><RichText of={m.content} /></div>{/if}{#if m === mine && !drafts.length}<span
                    class="uv-sup-rcpt"
                    style:color={m.read ? "var(--_a)" : undefined}
                  >
                    {m.read ? "Read" : "Sent"}
                    {m.time}
                  </span>{/if}{/each}
            </div>{/if}{/each}{#each drafts as d (d.key)}<div class="uv-sup-grp" data-me="true">
            <div class="uv-sup-bub" data-bad={d.error ? "" : undefined} dir="auto">
              {#if d.file}<Attached name={d.file.name} bytes={d.file.size} />{/if}{d.text}
            </div>
            {#if d.error}<p class="uv-sup-bad">
                Not sent. {d.error}<button
                  type="button"
                  onclick={() => {
                    root?.querySelector("textarea")?.focus();
                    void send(d.text, d.file, d.key);
                  }}
                >
                  Try again
                </button>
              </p>{:else}<span class="uv-sup-rcpt">Sending…</span>{/if}
          </div>{/each}{#if typing}<div class="uv-sup-grp">
            <Picture name={agent.name} />
            <div class="uv-sup-typing"><span class="uv-sup-vh">{agent.name} is typing</span><i></i><i></i><i></i></div>
          </div>{:else if replies.length && !ended}<div class="uv-sup-chips" role="group" aria-label="Suggested replies">
            {#each replies as r (r)}<button type="button" onclick={() => say(r)}>{r}</button>{/each}
          </div>{/if}
      </div>
      <div class="uv-sup-foot">
        {#if ended}{#if onRate && !rated}<form
              onsubmit={(e) => {
                e.preventDefault();
                void attempt(
                  () => onRate(score, comment.trim()),
                  () => (rated = true),
                );
              }}
            >
              <fieldset class="uv-sup-rate" disabled={busy}>
                <legend>How was this chat?</legend>
                <div class="uv-sup-faces">
                  {#each moods as [label, d], i (label)}<label>
                      <input type="radio" name={`${id}-score`} checked={score === i + 1} onchange={() => (score = i + 1)} /><Icon
                        d={`M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.5v.01M15 9.5v.01${d}`}
                      />{label}
                    </label>{/each}
                </div>
                {#if score}<textarea
                    aria-label="Anything to add?"
                    placeholder="Anything to add? (optional)"
                    value={comment}
                    oninput={(e) => (comment = e.currentTarget.value)}></textarea><button class="uv-sup-btn" data-main="true" style="width: 100%">
                    {busy ? "Sending…" : "Send rating"}
                  </button>{/if}
              </fieldset>
            </form>{:else}<p class="uv-sup-day" role="status">
              {rated ? "Thank you. Your rating was sent." : "This chat has ended."}
            </p>{/if}{@render alert()}{#if onRestart}<button
              type="button"
              class="uv-sup-btn"
              style="width: 100%"
              onclick={() => {
                onRestart();
                show(() => {
                  home = true;
                  drafts = [];
                  seen = 0;
                  score = 0;
                  comment = "";
                  rated = false;
                  error = "";
                });
              }}
            >
              Start a new conversation
            </button>{/if}{:else if asking}<div role="group" aria-label="End this chat?">
            <b>End this chat?</b>{@render alert()}
            <div class="uv-sup-row">
              <button
                type="button"
                class="uv-sup-btn"
                data-keep="true"
                disabled={busy}
                onclick={() =>
                  show(() => {
                    asking = false;
                    error = "";
                  })}
              >
                Keep chatting
              </button><button
                type="button"
                class="uv-sup-btn"
                data-main="true"
                disabled={busy}
                onclick={() => attempt(onEnd!, () => (asking = false))}
              >
                {busy ? "Ending…" : "End chat"}
              </button>
            </div>
          </div>{:else}{#if file}<div class="uv-sup-file">
              <Icon d={page} /><b>{file.name}</b>{size(file.size)}<button
                type="button"
                class="uv-sup-ic"
                aria-label={`Remove ${file.name}`}
                onclick={() => show(() => (file = undefined))}
              >
                <Icon d={cross} />
              </button>
            </div>{/if}{#snippet extra2()}<input
              bind:this={picker}
              type="file"
              hidden
              {accept}
              aria-label="File"
              onchange={(e) => {
                pick(e.currentTarget.files?.[0]);
                e.currentTarget.value = "";
              }}
            /><button type="button" class="uv-sup-ic" aria-label="Attach a file" onclick={() => picker?.click()}>
              <Icon d={clip} />
            </button>{/snippet}{@render field("Message", "Write a message…", extra2)}{@render alert()}{#if footnote}<p class="uv-sup-note">
              {footnote}
            </p>{/if}{/if}
      </div>{/if}
  </section>
  {#if missed.length && !open}{#key missed.at(-1)!.id}<button
        type="button"
        class="uv-sup-peek"
        tabindex={-1}
        aria-hidden="true"
        onclick={() =>
          show(() => {
            open = true;
            home = false;
          })}
      >
        <Picture name={missed.at(-1)!.from} /><span><b>{missed.at(-1)!.from}</b><i>{says(missed.at(-1)!)}</i></span>
      </button>{/key}{/if}<button
    type="button"
    class="uv-sup-launch"
    aria-expanded={open}
    aria-controls={`${id}-panel`}
    onclick={() =>
      open
        ? shut()
        : show(() => {
            const wasMissed = missed;
            open = true;
            if (wasMissed.length) home = false;
          })}
  >
    <Icon d={open ? down : bubble} /><span class="uv-sup-vh">
      {title}<span aria-live="polite">
        {#if missed.length}{`, ${missed.length} new. ${says(missed.at(-1)!)}`}{/if}
      </span>
    </span>{#if missed.length}{#key missed.length}<b aria-hidden="true">{missed.length}</b>{/key}{/if}
  </button>
</div>
