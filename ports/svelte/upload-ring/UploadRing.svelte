<script lang="ts">
  /**
   * Upload progress ring. Uiverse Originals, MIT: free to use and adapt. Svelte 5, no dependencies.
   *
   *   <UploadRing name={file.name} size={file.size} progress={sent} {status} {error} onCancel={() => xhr.abort()} onRetry={start} />
   *
   * `progress` is the real share sent, 0 to 1: `e.loaded / e.total` from `xhr.upload.onprogress` (fetch cannot report it).
   * At 1 it reads "Finishing" until you set `status` to "done", because the server may still refuse the file.
   * Screen readers can read the percentage at any time, and hear only how the upload ends.
   */
  import { LABELS, MARKS, ROUND, type UploadStatus } from "./upload-ring";
  import { left } from "./left";
  import "./upload-ring.css";

  let {
    name,
    progress,
    status,
    size,
    error,
    onCancel,
    onRetry,
    labels,
  }: {
    name: string;
    /** 0 to 1 */
    progress: number;
    status: UploadStatus;
    /** in bytes; adds "11.4 of 24.6 MB" */
    size?: number;
    /** why it failed, shown in place of "Upload failed" */
    error?: string;
    /** shows a cancel button while it uploads */
    onCancel?: () => void;
    /** shows a retry button after it failed or was cancelled */
    onRetry?: () => void;
    labels?: Partial<typeof LABELS>;
  } = $props();

  const id = $props.id();
  let root = $state<HTMLDivElement>();
  let onButton = false;
  const t = $derived({ ...LABELS, ...labels });
  const share = $derived(status === "done" ? 1 : Math.min(1, Math.max(0, progress || 0)));
  const percent = $derived(Math.floor(share * 100));
  const [unit, by] = $derived(((size ?? 0) < 1e6 ? ["KB", 1e3] : (size ?? 0) < 1e9 ? ["MB", 1e6] : ["GB", 1e9]) as [string, number]);
  const amount = (bytes: number) => (bytes / by).toFixed(size! / by < 100 ? 1 : 0);
  const total = $derived(size === undefined ? "" : `${amount(size)}\u00a0${unit}`);
  const sent = $derived(size === undefined ? "" : `${amount(size * share)} of ${total}`);
  const line = $derived(
    {
      uploading: [share < 1 ? t.uploading : t.finishing, share < 1 ? sent : total],
      done: [t.done, total],
      failed: [error || t.failed],
      cancelled: [t.cancelled],
    }[status]
      .filter(Boolean)
      .join(" · "),
  );
  const uploading = $derived(status === "uploading");
  const action = $derived(uploading ? onCancel : status === "done" ? undefined : onRetry);

  /* the upload can end while its cancel button has the focus: keep the place in the page */
  $effect(() => {
    if (!action && onButton) {
      onButton = false;
      root!.focus({ preventScroll: true });
    }
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="uv-ring" data-status={status} bind:this={root} role="group" aria-label={name} tabindex={-1}>
  <div
    class="uv-ring-dial"
    role="progressbar"
    aria-label={name}
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={percent}
    aria-valuetext={`${percent}%, ${line}`}
  >
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <defs>
        <linearGradient {id} x1="0" y1="0" x2="1" y2="1">
          <stop style="stop-color: var(--_a)" /><stop offset="1" stop-color="#22c55e" />
        </linearGradient>
      </defs><circle class="uv-ring-track" cx="36" cy="36" r="31" /><circle
        class="uv-ring-bar"
        data-empty={share === 0 || undefined}
        cx="36"
        cy="36"
        r="31"
        stroke={`url(#${id})`}
        stroke-dasharray={ROUND}
        stroke-dashoffset={ROUND * (1 - share)}
      />
    </svg><span class="uv-ring-fill"></span><span class="uv-ring-pct">{percent}%</span><span class="uv-ring-mark">
      <svg viewBox="0 0 30 30" aria-hidden="true">
        {#key status}<path d={MARKS[status]} />{/key}
      </svg>
    </span>
  </div>
  <div class="uv-ring-text"><b>{name}</b><span>{line}</span></div>
  <span class="uv-ring-sr" role="status">
    {#if !uploading}{`${name}: ${line}`}{/if}
  </span>{#if action}<button
      type="button"
      aria-label={`${uploading ? t.cancel : t.retry}: ${name}`}
      title={uploading ? t.cancel : t.retry}
      onclick={action}
      onfocusin={() => {
        onButton = true;
      }}
      onfocusout={(e) =>
        left(e, () => {
          onButton = false;
        })}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={uploading ? "m7 7 10 10M17 7 7 17" : "M19 12a7 7 0 1 1-2.2-5.1L19 9M19 4v5h-5"} /></svg>
    </button>{/if}
</div>
