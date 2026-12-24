"use client";

/**
 * Stacked toasts. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Toaster />                                  once, near the root of your app
 *   toast("Payment received", { text: "From Najd Studio", kind: "success" })     from anywhere
 *
 * New ones push the old back into a deck; hover or focus fans it out and stops the clock. `action`
 * adds a button, such as Undo.
 */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const css = `
.uv-toasts { position: fixed; bottom: 24px; inset-inline-end: 24px; z-index: 900; width: min(340px, calc(100vw - 32px)); height: var(--h, 0); margin: 0; padding: 0; list-style: none; font: 13px/1.35 ui-sans-serif, system-ui, "Segoe UI", sans-serif; pointer-events: none; }
.uv-toasts[data-open] { height: var(--all); pointer-events: auto; }
.uv-toasts > li { position: absolute; bottom: 0; box-sizing: border-box; display: grid; grid-template-columns: 22px 1fr auto; gap: 10px; align-items: start; width: 100%; padding: 14px; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; color: #111827; box-shadow: 0 10px 30px -12px #0004; pointer-events: auto; transform-origin: 50% 0; transform: translateY(calc(var(--i) * -14px)) scale(calc(1 - var(--i) * .05)); opacity: calc(1 - var(--i) * .25); transition: transform .4s cubic-bezier(.2, .8, .2, 1), opacity .4s; }
@starting-style { .uv-toasts > li { transform: translateY(110%); opacity: 0; } }
.uv-toasts > li[data-deep] { opacity: 0; pointer-events: none; }
.uv-toasts[data-open] > li { transform: translateY(calc(var(--y) * -1px)); opacity: 1; pointer-events: auto; }
.uv-toasts > li[data-out], .uv-toasts[data-open] > li[data-out] { opacity: 0; transform: translateX(60%); transition-duration: .3s; }
.uv-toasts:dir(rtl) > li[data-out] { transform: translateX(-60%); }
.uv-toasts i { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: #2563eb; color: #fff; font-style: normal; font-size: 12px; font-weight: 700; }
.uv-toasts i[data-kind="success"] { background: #15803d; } .uv-toasts i[data-kind="warning"] { background: #b45309; } .uv-toasts i[data-kind="error"] { background: #b91c1c; }
.uv-toasts b { display: block; font-weight: 600; line-height: 22px; }
.uv-toasts p { margin: 0; color: #5b6270; }
.uv-toasts button { margin: 0; padding: 0; border: 0; border-radius: 6px; background: none; color: #6b7280; font: inherit; cursor: pointer; }
.uv-toasts-x { width: 24px; height: 24px; font-size: 17px !important; line-height: 1 !important; }
.uv-toasts-x:hover { background: #f3f4f6; color: #111827; }
.uv-toasts .uv-toasts-act { margin-top: 6px; color: #1d4ed8; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.uv-toasts button:focus-visible { outline: 2px solid #2563eb; }
@media (prefers-reduced-motion: reduce) { .uv-toasts > li { transition: none; } }
`;

type Kind = "info" | "success" | "warning" | "error";
type Options = { text?: ReactNode; kind?: Kind; /** milliseconds; 0 stays until closed */ ms?: number; action?: { label: string; onClick: () => void } };
type Toast = Options & { id: number; title: ReactNode; out?: boolean };

/* one list for the whole app, so toast() works outside components too */
const MAX = 5, NONE: Toast[] = [];
let list = NONE, nextId = 0;
const readers = new Set<() => void>();
const set = (next: Toast[]) => { list = next; readers.forEach((tell) => tell()); };
const subscribe = (tell: () => void) => { readers.add(tell); return () => { readers.delete(tell); }; };

/** Shows a toast and returns a function that closes it. */
export function toast(title: ReactNode, options: Options = {}) {
  const id = ++nextId;
  set([{ ...options, id, title }, ...list].slice(0, MAX));
  return () => dismiss(id);
}
function dismiss(id: number) {
  set(list.map((t) => (t.id === id ? { ...t, out: true } : t)));
  setTimeout(() => set(list.filter((t) => t.id !== id)), 300);
}

const marks = { info: "i", success: "✓", warning: "!", error: "×" };

export function Toaster({ label = "Notifications" }: { label?: string }) {
  const toasts = useSyncExternalStore(subscribe, () => list, () => NONE);
  const [open, setOpen] = useState(false);
  const ol = useRef<HTMLOListElement>(null);
  const live = toasts.filter((t) => !t.out);

  /* where each one goes when the deck fans out depends on how tall the ones below it are */
  useLayoutEffect(() => {
    let y = 0;
    for (const li of ol.current!.querySelectorAll<HTMLElement>("li:not([data-out])")) {
      li.style.setProperty("--y", String(y));
      y += li.offsetHeight + 10;
    }
    ol.current!.style.setProperty("--all", `${y}px`);
  }, [toasts]);

  /* a toast that goes away under the pointer or with the focus sends no "left" event: look for ourselves, or the clock stays stopped */
  useEffect(() => {
    if (!open) return;
    const check = () => {
      const el = ol.current;
      if (el && !el.contains(document.activeElement) && !(el.matches(":hover") && matchMedia("(hover: hover)").matches)) setOpen(false);
    };
    const timer = setTimeout(check, 150);
    document.addEventListener("pointermove", check);
    return () => { clearTimeout(timer); document.removeEventListener("pointermove", check); };
  }, [open, toasts]);

  return (
    <>
      <style href="uv-stacked-toasts" precedence="medium">{css}</style>
      <ol
        ref={ol} className="uv-toasts" role="status" aria-label={label} data-open={(open && live.length > 0) || undefined}
        onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(e.currentTarget.matches(":hover"))}
      >
        {toasts.map((t) => {
          const i = live.indexOf(t);
          return <Item key={t.id} toast={t} index={Math.max(0, i)} still={open} />;
        })}
      </ol>
    </>
  );
}

function Item({ toast: t, index, still }: { toast: Toast; index: number; still: boolean }) {
  const { id, ms = 6000, out } = t;
  useEffect(() => {
    if (!ms || still || out) return;
    const timer = setTimeout(() => dismiss(id), ms);
    return () => clearTimeout(timer);
  }, [id, ms, still, out]);
  return (
    <li data-out={out || undefined} data-deep={index > 2 || undefined} style={{ "--i": Math.min(index, 3), zIndex: MAX - index } as React.CSSProperties}>
      <i data-kind={t.kind} aria-hidden="true">{marks[t.kind ?? "info"]}</i>
      <div>
        <b>{t.title}</b>
        {t.text ? <p>{t.text}</p> : null}
        {t.action ? <button type="button" className="uv-toasts-act" onClick={() => { t.action!.onClick(); dismiss(id); }}>{t.action.label}</button> : null}
      </div>
      <button type="button" className="uv-toasts-x" aria-label="Dismiss" onClick={() => dismiss(id)}>×</button>
    </li>
  );
}

const samples: [string, Options][] = [
  ["Payment received", { text: "SAR 4,200 from Najd Studio", kind: "success" }],
  ["Deploy finished", { text: "The new version went live in 48s" }],
  ["Storage almost full", { text: "You've used 92% of 50 GB", kind: "warning" }],
  ["Message archived", { action: { label: "Undo", onClick: () => toast("Message restored", { kind: "success" }) } }],
];

export default function StackedToastsExample() {
  const [n, setN] = useState(0);
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 320, borderRadius: 16, background: "#f3f4f6" }}>
      <button type="button" onClick={() => { toast(...samples[n % samples.length]); setN(n + 1); }} style={{ height: 40, padding: "0 16px", border: "1px solid #d1d5db", borderRadius: 10, background: "#fff", color: "#111827", font: "600 13px ui-sans-serif, system-ui, sans-serif", cursor: "pointer" }}>Show a notification</button>
      <Toaster />
    </div>
  );
}
