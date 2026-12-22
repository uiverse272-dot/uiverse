"use client";

/**
 * Copy button. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CopyButton text="npm install" />
 *
 * The icon turns from copy to check, the label slides, and screen readers hear "Copied". Browsers
 * only allow copying on https and localhost; elsewhere the label says it didn't work.
 */
import { useEffect, useRef, useState } from "react";

const css = `
.uv-copy { position: relative; box-sizing: border-box; display: inline-flex; align-items: center; gap: 8px; height: 46px; margin: 0; padding: 0 16px; border: 0; border-radius: var(--uv-radius, 10px); overflow: hidden; background: var(--uv-accent, #18181b); color: var(--uv-on, #fff); font: 500 16px/1 ui-sans-serif, system-ui, sans-serif; cursor: pointer; transition: background .3s, transform .12s; }
.uv-copy:active { transform: scale(.96); }
.uv-copy:focus-visible { outline: 2px solid #6366f1; outline-offset: 3px; }
.uv-copy[data-state="done"] { background: #15803d; }
.uv-copy[data-state="failed"] { background: #b91c1c; }
.uv-copy svg { grid-area: 1 / 1; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; transition: transform .35s cubic-bezier(.2, .8, .2, 1.4), opacity .2s; }
.uv-copy > span { display: grid; overflow: hidden; }
.uv-copy svg + svg { transform: scale(.3) rotate(-30deg); opacity: 0; }
.uv-copy svg + svg path { stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .35s .1s; }
.uv-copy[data-state="done"] svg { transform: scale(.3) rotate(30deg); opacity: 0; }
.uv-copy[data-state="done"] svg + svg { transform: none; opacity: 1; }
.uv-copy[data-state="done"] svg + svg path { stroke-dashoffset: 0; }
.uv-copy b { grid-area: 1 / 1; padding: 1px 0; font-weight: inherit; line-height: 1.2; opacity: 0; transform: translateY(100%); transition: transform .35s cubic-bezier(.2, .8, .2, 1), opacity .25s; }
.uv-copy b[data-on] { opacity: 1; transform: none; }
.uv-copy-say { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media (prefers-reduced-motion: reduce) { .uv-copy, .uv-copy * { transition: none !important; } }
`;

export function CopyButton({ text, label = "Copy", done = "Copied", failed = "Press ⌘C", onCopy }: { text: string; label?: string; done?: string; failed?: string; onCopy?: () => void }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
      onCopy?.();
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1800);
  }
  return (
    <>
      <style href="uv-copy-button" precedence="medium">{css}</style>
      <button type="button" className="uv-copy" data-state={state} aria-label={label} onClick={copy}>
        <span aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M7 5h5a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM11 2.5H4A1.5 1.5 0 0 0 2.5 4v7" /></svg>
          <svg viewBox="0 0 16 16"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
        </span>
        <span aria-hidden="true"><b data-on={state === "idle" || undefined}>{label}</b><b data-on={state === "done" || undefined}>{done}</b><b data-on={state === "failed" || undefined}>{failed}</b></span>
      </button>
      <span className="uv-copy-say" role="status">{state === "idle" ? "" : state === "done" ? done : failed}</span>
    </>
  );
}

export default function CopyButtonExample() {
  const command = "npm create vite";
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "7px 7px 7px 20px", border: "1px solid #e7e5e0", borderRadius: 16, background: "#fff", color: "#18181b" }}>
      <code style={{ font: "15px ui-monospace, Menlo, monospace" }}>{command}</code>
      <CopyButton text={command} />
    </div>
  );
}
