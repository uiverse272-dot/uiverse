<script lang="ts">
  /**
   * Copy button. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <CopyButton text="npm install" />
   *
   * The icon turns from copy to check, the label slides, and screen readers hear "Copied". Browsers
   * only allow copying on https and localhost; elsewhere the label says it didn't work.
   */
  import { onMount } from "svelte";
  import "./copy-button.css";

  let {
    text,
    label = "Copy",
    done = "Copied",
    failed = "Press ⌘C",
    onCopy,
  }: { text: string; label?: string; done?: string; failed?: string; onCopy?: () => void } = $props();

  let mode = $state<"idle" | "done" | "failed">("idle");
  let timer: ReturnType<typeof setTimeout> | undefined;
  onMount(() => () => clearTimeout(timer));

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      mode = "done";
      onCopy?.();
    } catch {
      mode = "failed";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (mode = "idle"), 1800);
  }
</script>

<button type="button" class="uv-copy" data-state={mode} aria-label={label} onclick={copy}>
  <span aria-hidden="true">
    <svg viewBox="0 0 16 16">
      <path d="M7 5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM11 2.5H4A1.5 1.5 0 0 0 2.5 4v7" />
    </svg><svg viewBox="0 0 16 16"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
  </span><span aria-hidden="true">
    <b data-on={mode === "idle" || undefined}>{label}</b><b data-on={mode === "done" || undefined}>{done}</b><b
      data-on={mode === "failed" || undefined}
    >
      {failed}
    </b>
  </span>
</button><span class="uv-copy-say" role="status">
  {#if mode !== "idle"}{mode === "done" ? done : failed}{/if}
</span>
