"use client";

/**
 * Upload progress ring. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <UploadRing name={file.name} size={file.size} progress={sent} status={status} error={error} onCancel={() => xhr.abort()} onRetry={start} />
 *
 * `progress` is the real share sent, 0 to 1: `e.loaded / e.total` from `xhr.upload.onprogress` (fetch cannot report it).
 * At 1 it reads "Finishing" until you set `status` to "done", because the server may still refuse the file.
 * Screen readers can read the percentage at any time, and hear only how the upload ends.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-ring, .uv-ring * { box-sizing: border-box; }
.uv-ring { --_a: var(--uv-accent, #6366f1); --_soft: #5f6675; display: flex; align-items: center; gap: 18px; width: 100%; max-width: 360px; padding: 18px 20px; border: 1px solid #e0e7ff; border-radius: var(--uv-radius, 20px); background: var(--uv-surface, #fff); color: var(--uv-ink, #1e1b4b); font: 14px/1.4 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; text-align: start; box-shadow: 0 20px 50px -24px #312e8159; }
.uv-ring:focus { outline: 0; }
.uv-ring:focus-visible { outline: 2px solid var(--_a); outline-offset: 3px; }
.uv-ring svg { display: block; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.uv-ring-dial { position: relative; flex: none; width: 72px; height: 72px; }
.uv-ring-dial > * { position: absolute; inset: 0; }
.uv-ring-dial > svg { width: 100%; height: 100%; stroke-width: 6; transform: rotate(-90deg); }
.uv-ring-track { stroke: #e6eafd; }
.uv-ring-bar { transition: stroke-dashoffset .15s linear, stroke .25s; }
.uv-ring [data-empty] { opacity: 0; }
.uv-ring-fill { inset: 6px; border-radius: 50%; background: linear-gradient(135deg, var(--_a), #22c55e); transform: scale(0); transition: transform .45s cubic-bezier(.2, .8, .2, 1.4); }
.uv-ring-pct, .uv-ring-mark { display: grid; place-items: center; }
.uv-ring-pct { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; transition: opacity .25s, transform .25s; }
.uv-ring-mark svg { width: 30px; height: 30px; stroke: #fff; stroke-width: 3; }
.uv-ring-mark path { stroke-dasharray: 26; stroke-dashoffset: 26; }
.uv-ring:not([data-status="uploading"]) .uv-ring-pct { opacity: 0; transform: scale(.6); }
.uv-ring:not([data-status="uploading"]) .uv-ring-mark path { stroke-dashoffset: 0; transition: stroke-dashoffset .35s .25s ease-out; }
.uv-ring[data-status="done"] .uv-ring-fill { transform: scale(1); }
.uv-ring[data-status="failed"] .uv-ring-bar, .uv-ring[data-status="failed"] .uv-ring-mark svg { stroke: #dc2626; }
.uv-ring[data-status="cancelled"] .uv-ring-bar { stroke: #a3a9b8; }
.uv-ring[data-status="cancelled"] .uv-ring-mark svg { stroke: var(--_soft); }
.uv-ring-text { flex: 1; min-width: 0; }
.uv-ring-text b { display: block; font-weight: 650; overflow-wrap: anywhere; }
.uv-ring-text span { display: block; margin-top: 2px; color: var(--_soft); font-size: 12.5px; font-variant-numeric: tabular-nums; }
.uv-ring[data-status="done"] .uv-ring-text span { color: #15803d; }
.uv-ring[data-status="failed"] .uv-ring-text span { color: #c81e1e; }
.uv-ring button { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: 0; margin-inline-end: -10px; padding: 0; border: 0; border-radius: 12px; background: none; color: var(--_soft); cursor: pointer; }
.uv-ring button:hover { background: #eef2ff; color: inherit; }
.uv-ring button:focus-visible { outline: 2px solid var(--_a); outline-offset: -2px; }
.uv-ring button svg { width: 20px; height: 20px; stroke: currentColor; stroke-width: 2; }
.uv-ring .uv-ring-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .uv-ring * { transition: none !important; } }
`;

export type UploadStatus = "uploading" | "done" | "failed" | "cancelled";
const LABELS = { uploading: "Uploading", finishing: "Finishing", done: "Uploaded", failed: "Upload failed", cancelled: "Cancelled", cancel: "Cancel upload", retry: "Upload again" };
const MARKS = { uploading: "", done: "m8 15.5 5 5 9-10", failed: "M15 7v10M15 22.5v.1", cancelled: "m10 10 10 10M20 10 10 20" };
const ROUND = 2 * Math.PI * 31;

export function UploadRing({
  name, progress, status, size, error, onCancel, onRetry, labels,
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
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const onButton = useRef(false);
  const t = { ...LABELS, ...labels };
  const share = status === "done" ? 1 : Math.min(1, Math.max(0, progress || 0));
  const percent = Math.floor(share * 100);
  const [unit, by] = (size ?? 0) < 1e6 ? ["KB", 1e3] : (size ?? 0) < 1e9 ? ["MB", 1e6] : ["GB", 1e9];
  const amount = (bytes: number) => (bytes / by).toFixed(size! / by < 100 ? 1 : 0);
  const total = size === undefined ? "" : `${amount(size)}\u00a0${unit}`;
  const sent = size === undefined ? "" : `${amount(size * share)} of ${total}`;
  const line = {
    uploading: [share < 1 ? t.uploading : t.finishing, share < 1 ? sent : total],
    done: [t.done, total],
    failed: [error || t.failed],
    cancelled: [t.cancelled],
  }[status].filter(Boolean).join(" · ");
  const uploading = status === "uploading";
  const action = uploading ? onCancel : status === "done" ? undefined : onRetry;

  /* the upload can end while its cancel button has the focus: keep the place in the page */
  useEffect(() => {
    if (!action && onButton.current) { onButton.current = false; root.current!.focus({ preventScroll: true }); }
  }, [action]);

  return (
    <div className="uv-ring" data-status={status} ref={root} role="group" aria-label={name} tabIndex={-1}>
      <style href="uv-upload-ring" precedence="medium">{css}</style>
      <div className="uv-ring-dial" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-valuetext={`${percent}%, ${line}`}>
        <svg viewBox="0 0 72 72" aria-hidden="true">
          <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop style={{ stopColor: "var(--_a)" }} /><stop offset="1" stopColor="#22c55e" /></linearGradient></defs>
          <circle className="uv-ring-track" cx="36" cy="36" r="31" />
          {/* a round cap still paints a dot at zero length */}
          <circle className="uv-ring-bar" data-empty={share === 0 || undefined} cx="36" cy="36" r="31" stroke={`url(#${id})`} strokeDasharray={ROUND} strokeDashoffset={ROUND * (1 - share)} />
        </svg>
        <span className="uv-ring-fill" />
        <span className="uv-ring-pct">{percent}%</span>
        <span className="uv-ring-mark"><svg viewBox="0 0 30 30" aria-hidden="true"><path key={status} d={MARKS[status]} /></svg></span>
      </div>
      <div className="uv-ring-text"><b>{name}</b><span>{line}</span></div>
      <span className="uv-ring-sr" role="status">{uploading ? "" : `${name}: ${line}`}</span>
      {action ? (
        <button type="button" aria-label={`${uploading ? t.cancel : t.retry}: ${name}`} title={uploading ? t.cancel : t.retry} onClick={action} onFocus={() => { onButton.current = true; }} onBlur={() => { onButton.current = false; }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={uploading ? "m7 7 10 10M17 7 7 17" : "M19 12a7 7 0 1 1-2.2-5.1L19 9M19 4v5h-5"} /></svg>
        </button>
      ) : null}
    </div>
  );
}

/* Stands in for a real upload: uneven steps like a network, and one that drops the first time. Yours sets the same two values from xhr events. */
function useFakeUpload(failsAt?: number) {
  const [upload, setUpload] = useState<{ progress: number; status: UploadStatus; tries: number }>({ progress: 0, status: "uploading", tries: 0 });
  const running = upload.status === "uploading";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const luck = Math.random();
      setUpload((u) => {
        const progress = Math.min(1, u.progress + (luck < 0.25 ? 0 : luck * 0.035));
        if (failsAt && !u.tries && progress >= failsAt) return { ...u, status: "failed" };
        return { ...u, progress, status: progress === 1 ? "done" : u.status };
      });
    }, 60);
    return () => clearInterval(timer);
  }, [running, failsAt]);
  return {
    progress: upload.progress, status: upload.status,
    cancel: () => setUpload((u) => ({ ...u, status: "cancelled" })),
    retry: () => setUpload((u) => ({ progress: 0, status: "uploading", tries: u.tries + 1 })),
  };
}

export default function UploadRingExample() {
  const guide = useFakeUpload();
  const film = useFakeUpload(0.62);
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, padding: "48px 16px", borderRadius: 20, background: "#eef2ff" }}>
      <UploadRing name="brand-guidelines.pdf" size={24.6e6} progress={guide.progress} status={guide.status} onCancel={guide.cancel} onRetry={guide.retry} />
      <UploadRing name="launch-film.mp4" size={318e6} progress={film.progress} status={film.status} error="The connection dropped" onCancel={film.cancel} onRetry={film.retry} />
    </div>
  );
}
