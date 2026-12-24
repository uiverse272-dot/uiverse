<script lang="ts">
  import { flushSync, untrack } from "svelte";
  import "./comment-thread.css";

  let {
    label,
    action,
    initial = "",
    placeholder,
    people,
    onSubmit,
    onCancel,
  }: {
    label: string;
    action: string;
    initial?: string;
    placeholder?: string;
    people: string[];
    onSubmit: (text: string) => void;
    onCancel?: () => void;
  } = $props();

  const id = $props.id();
  let field = $state<HTMLTextAreaElement>();
  let text = $state(untrack(() => initial));
  let typed = $state<string | null>(null);
  let at = $state(0);
  const names = $derived(
    typed === null
      ? []
      : people
          .filter(
            (n) =>
              n !== typed &&
              n
                .toLowerCase()
                .split(" ")
                .some((w) => w.startsWith(typed!.toLowerCase())),
          )
          .slice(0, 5),
  );

  function change(value: string, caret: number) {
    text = value;
    typed = /(?:^|[^\p{L}\p{N}])@([\p{L}\p{N}]*)$/u.exec(value.slice(0, caret))?.[1] ?? null;
    at = 0;
  }
  function pick(name: string) {
    const el = field!,
      end = el.selectionStart,
      before = `${text.slice(0, end - typed!.length)}${name} `;
    flushSync(() => {
      text = before + text.slice(end);
      typed = null;
    });
    el.setSelectionRange(before.length, before.length);
  }
  function submit() {
    const wasText = text;

    if (!wasText.trim()) return;
    text = "";
    typed = null;
    field?.focus();
    onSubmit(wasText.trim());
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (names.length && step) at = (at + step + names.length) % names.length;
    else if (names.length && (e.key === "Enter" || e.key === "Tab") && !e.shiftKey && !e.metaKey && !e.ctrlKey) pick(names[at]);
    else if (e.key === "Escape" && names.length) typed = null;
    else if (e.key === "Escape" && onCancel) onCancel();
    else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
</script>

<div class="uv-cthr-box">
  <textarea
    bind:this={field}
    rows={Math.min(8, text.split("\n").length)}
    dir={text ? "auto" : undefined}
    aria-label={label}
    {placeholder}
    value={text}
    aria-autocomplete="list"
    aria-controls={names.length ? `${id}-at` : undefined}
    aria-activedescendant={names.length ? `${id}-${at}` : undefined}
    onfocusin={(e) => !e.currentTarget.selectionEnd && e.currentTarget.setSelectionRange(text.length, text.length)}
    oninput={(e) => change(e.currentTarget.value, e.currentTarget.selectionStart)}
    onfocusout={() => (typed = null)}
    onkeydown={onKeyDown}></textarea>{#if names.length}<div class="uv-cthr-at" id={`${id}-at`} role="listbox" aria-label="People to mention">
      {#each names as n, i (n)}<!-- svelte-ignore a11y_interactive_supports_focus, a11y_click_events_have_key_events --><div
          id={`${id}-${i}`}
          role="option"
          aria-selected={i === at}
          onpointerdown={(e) => e.preventDefault()}
          onpointermove={() => i !== at && (at = i)}
          onclick={() => pick(n)}
        >
          {n}
        </div>{/each}
    </div>{/if}
  <div>
    <span>@ to mention, **bold**, `code`</span>{#if onCancel}<button type="button" onclick={onCancel}>Cancel</button>{/if}<button
      type="button"
      class="uv-cthr-send"
      disabled={!text.trim()}
      aria-keyshortcuts="Control+Enter Meta+Enter"
      onclick={submit}
    >
      {action}
    </button>
  </div>
</div>
