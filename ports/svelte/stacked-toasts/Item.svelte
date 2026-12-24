<script lang="ts">
  import { dismiss, marks, MAX } from "./stacked-toasts";
  import RichText from "./RichText.svelte";
  import type { Toast } from "./types";
  import "./stacked-toasts.css";

  let { toast: t, index, still }: { toast: Toast; index: number; still: boolean } = $props();

  const { id, ms = 6000, out } = $derived(t);
  $effect(() => {
    void id;
    if (!ms || still || out) return;
    const timer = setTimeout(() => dismiss(id), ms);
    return () => clearTimeout(timer);
  });
</script>

<li data-out={out || undefined} data-deep={index > 2 || undefined} style:--i={Math.min(index, 3)} style:z-index={MAX - index}>
  <i data-kind={t.kind} aria-hidden="true">{marks[t.kind ?? "info"]}</i>
  <div>
    <b><RichText of={t.title} /></b>{#if t.text}<p><RichText of={t.text} /></p>{/if}{#if t.action}<button
        type="button"
        class="uv-toasts-act"
        onclick={() => {
          t.action!.onClick();
          dismiss(id);
        }}
      >
        {t.action.label}
      </button>{/if}
  </div>
  <button type="button" class="uv-toasts-x" aria-label="Dismiss" onclick={() => dismiss(id)}>×</button>
</li>
