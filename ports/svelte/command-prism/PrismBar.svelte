<script lang="ts">
  /**
   * Prism writing command bar. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <PrismBar {text} onTextChange={(v) => (text = v)} commands={[{ label: "Uppercase", run: (t) => t.toUpperCase() }]} />
   *
   * Type to filter, arrows and Enter to run: the command rewrites the text below it. A command may
   * return a promise, for example from your model; Escape cancels it, and an error is shown with the
   * text left alone. `onAsk` also takes words that match no command.
   */
  import { onMount } from "svelte";
  import { type PrismCommand, type PrismResult } from "./command-prism";
  import "./command-prism.css";

  let {
    text,
    onTextChange,
    commands,
    onAsk,
    placeholder = "Ask Prism…",
    textLabel = "Working text",
  }: {
    text: string;
    onTextChange: (text: string) => void;
    commands: PrismCommand[];
    /** offered when the words match no command */
    onAsk?: (question: string, text: string, signal: AbortSignal) => PrismResult | Promise<PrismResult>;
    placeholder?: string;
    textLabel?: string;
  } = $props();

  const id = $props.id();
  let query = $state("");
  let at = $state(0);
  let said = $state("");
  let error = $state("");
  let busy = $state(false);
  let undo = $state.raw<{ from: string; to: string } | null>(null);
  let input = $state<HTMLInputElement>();
  let list = $state<HTMLDivElement>();
  let job = null as AbortController | null;
  onMount(() => () => job?.abort());

  const q = $derived(query.trim());
  const rows = $derived.by(() => {
    const rows = commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
    if (!rows.length && onAsk) rows.push({ label: `Ask “${q}”`, run: (t, signal) => onAsk(q, t, signal) });
    return rows;
  });

  const search = (value: string) => {
    query = value;
    at = 0;
  };
  async function run(c: PrismCommand) {
    if (busy) return;
    const { signal } = (job = new AbortController());
    error = "";
    said = `${c.label}…`;
    busy = true;
    try {
      const result = await c.run(text, signal);
      if (signal.aborted) return;
      if (typeof result === "string") {
        undo = { from: text, to: result };
        onTextChange(result);
      }
      said = typeof result === "string" ? c.label : result.say;
      search("");
    } catch (e) {
      if (signal.aborted) return;
      error = e instanceof Error && e.message ? e.message : "That didn't work. Your text is unchanged.";
    }
    busy = false;
  }
  function onKeyDown(e: KeyboardEvent) {
    const wasAt = at;

    if (e.isComposing) return; /* Enter and arrows belong to the input method */
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && rows.length) {
      e.preventDefault();
      const to = (wasAt + step + rows.length) % rows.length;
      at = to;
      list!.children[to].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && rows[wasAt]) {
      e.preventDefault();
      run(rows[wasAt]);
    } else if (e.key === "Escape" && busy) {
      job!.abort();
      busy = false;
      said = "Stopped";
    } else if (e.key === "Escape") search("");
  }
</script>

<div class="uv-prism" aria-busy={busy}>
  <div class="uv-prism-ask">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1c1.2 6.6 4.4 9.8 11 11-6.6 1.2-9.8 4.4-11 11-1.2-6.6-4.4-9.8-11-11 6.6-1.2 9.8-4.4 11-11Z" />
    </svg><input
      bind:this={input}
      role="combobox"
      aria-expanded={rows.length > 0}
      aria-controls={`${id}-list`}
      aria-autocomplete="list"
      aria-activedescendant={rows.length ? `${id}-${at}` : undefined}
      aria-label={placeholder}
      {placeholder}
      autocomplete="off"
      spellcheck={false}
      value={query}
      oninput={(e) => search(e.currentTarget.value)}
      onkeydown={onKeyDown}
    /><kbd aria-hidden="true">esc</kbd>
  </div>
  <div class="uv-prism-list" id={`${id}-list`} role="listbox" aria-label="Commands" bind:this={list}>
    {#each rows as c, i (c.label)}<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events --><div
        id={`${id}-${i}`}
        role="option"
        aria-selected={i === at}
        onpointermove={() => i !== at && (at = i)}
        onmousedown={(e) => e.preventDefault()}
        onclick={() => run(c)}
      >
        {c.label}<span aria-hidden="true">↵</span>
      </div>{/each}
  </div>
  {#if !rows.length}<p class="uv-prism-none" role="status">No command called “{q}”</p>{/if}
  <div class="uv-prism-text">
    <div>
      {#if error}<p role="alert">{error}</p>{:else}<p role="status">{said || textLabel}</p>{/if}{#if undo && undo.to === text && !busy}<button
          type="button"
          onclick={() => {
            onTextChange(undo!.from);
            undo = null;
            said = "Undone";
            input!.focus();
          }}
        >
          Undo
        </button>{/if}
    </div>
    <textarea
      dir="auto"
      aria-label={textLabel}
      value={text}
      readonly={busy}
      oninput={(e) => {
        onTextChange(e.currentTarget.value);
        said = "";
        error = "";
      }}></textarea>
  </div>
</div>
