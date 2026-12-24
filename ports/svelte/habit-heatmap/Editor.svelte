<script lang="ts">
  import { onMount, untrack } from "svelte";
  import { type Entry, type Words } from "./habit-heatmap";
  import type { Habit } from "./types";
  import "./habit-heatmap.css";

  let {
    habit,
    entry,
    title,
    t,
    amount,
    anchor,
    save,
    close,
  }: {
    habit: Habit;
    entry?: Entry;
    title: string;
    t: Words;
    amount: (v: number) => string;
    anchor: () => HTMLElement | null | undefined;
    save: (entry: Entry | null) => Promise<void>;
    close: () => void;
  } = $props();

  const id = $props.id();
  const { step = 1, max = Infinity } = $derived(habit);
  let value = $state(untrack(() => (entry ? String(entry.value) : "")));
  let note = $state(untrack(() => entry?.note ?? ""));
  let wrong = $state("");
  let busy = $state(false);
  let dialog = $state<HTMLDialogElement>();
  let input = $state<HTMLInputElement>();
  const find = untrack(() => anchor);

  onMount(() => {
    const el = dialog!,
      day = find();
    const place = () => {
      if (!day) return;
      const b = day.getBoundingClientRect(),
        below = b.bottom + 8 + el.offsetHeight < innerHeight;
      el.style.left = `${Math.max(8, Math.min(b.left + b.width / 2 - el.offsetWidth / 2, innerWidth - el.offsetWidth - 8))}px`;
      el.style.top = `${below ? b.bottom + 8 : Math.max(8, b.top - el.offsetHeight - 8)}px`;
    };
    el.showModal();
    place();
    input?.select();
    addEventListener("resize", place);
    return () => {
      removeEventListener("resize", place);
      el.close();
      day?.focus({ preventScroll: true });
    };
  });

  async function send(next: Entry | null) {
    if (busy) return;
    busy = true;
    try {
      await save(next);
    } catch (e) {
      wrong = e instanceof Error && e.message ? e.message : t.failed;
      busy = false;
    }
  }
  function submit(e: SubmitEvent) {
    e.preventDefault();
    const v = Number(value),
      bad = !(v > 0) || !Number.isFinite(v) ? t.number : v > max ? t.tooMuch(amount(max)) : "";
    wrong = bad;
    if (bad) input?.select();
    else void send({ value: v, note: note.trim() || undefined });
  }
  const nudge = (by: number) => {
    wrong = "";
    value = String(Number(Math.min(max, Math.max(step, (Number(value) || 0) + by)).toFixed(6)));
  };
</script>

<dialog
  bind:this={dialog}
  class="uv-habit-ed"
  aria-labelledby={`${id}-title`}
  oncancel={(e) => {
    e.preventDefault();
    close();
  }}
  onpointerdown={(e) => {
    const b = e.currentTarget.getBoundingClientRect();
    if (e.target === e.currentTarget && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) close();
  }}
>
  <form novalidate onsubmit={submit}>
    <h2 id={`${id}-title`}>{title}</h2>
    <label for={`${id}-value`}>{habit.name} ({habit.unit})</label>
    <div class="uv-habit-row">
      <button type="button" class="uv-habit-step" aria-label={t.less} onclick={() => nudge(-step)}>−</button><input
        bind:this={input}
        id={`${id}-value`}
        type="number"
        inputmode="decimal"
        step="any"
        {value}
        aria-invalid={!!wrong}
        aria-describedby={`${id}-wrong`}
        oninput={(e) => {
          value = e.currentTarget.value;
          wrong = "";
        }}
      /><button type="button" class="uv-habit-step" aria-label={t.more} onclick={() => nudge(step)}>+</button>
    </div>
    <p id={`${id}-wrong`} role="alert">{wrong}</p>
    <label>
      {t.note}<input value={note} maxlength={80} autocomplete="off" placeholder={t.optional} oninput={(e) => (note = e.currentTarget.value)} />
    </label>
    <div class="uv-habit-row">
      {#if entry}<button type="button" disabled={busy} onclick={() => send(null)}>{t.clear}</button>{/if}<button type="button" onclick={close}>
        {t.cancel}
      </button><button type="submit" class="uv-habit-go" aria-disabled={busy}>{busy ? t.saving : t.save}</button>
    </div>
  </form>
</dialog>
