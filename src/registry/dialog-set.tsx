"use client";

/**
 * Dialog set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Dialog open={open} onClose={close} title="Leave without publishing?">…</Dialog>
 *   <ConfirmDialog open={open} onClose={close} onConfirm={remove} title="Delete this project?" phrase="north-pier" />
 *
 * Built on the native dialog element, so the browser holds the focus, closes on Escape and gives
 * the focus back. With `sticky`, a click outside nudges the dialog instead of closing it.
 */
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";

const css = `
.uv-dialog, .uv-dialog * { box-sizing: border-box; }
.uv-dialog { --_y: var(--uv-accent, #ffd43d); width: min(440px, calc(100vw - 28px)); max-width: none; max-height: calc(100dvh - 28px); margin: auto; padding: 24px; overflow: auto; border: 2.5px solid #141414; background: #fff; color: #141414; font-size: 16px; line-height: 1.4; box-shadow: 10px 10px 0 #141414; }
.uv-dialog[open] { animation: uv-dialog-drop .28s cubic-bezier(.2, 1.4, .4, 1); }
@keyframes uv-dialog-drop { from { transform: translateY(-26px) rotate(-1.5deg); opacity: 0; } }
.uv-dialog::backdrop { background: repeating-linear-gradient(45deg, #141414cc 0 6px, #141414b8 6px 12px); }
.uv-dialog[data-sticky] { border-top: 14px solid; border-image: repeating-linear-gradient(-45deg, #141414 0 14px, #ffd43d 14px 28px) 14; border-image-width: 14px 0 0; outline: 2.5px solid #141414; }
.uv-dialog[data-shake] { animation: uv-dialog-shake .35s; }
@keyframes uv-dialog-shake { 25% { transform: translateX(-7px); } 50% { transform: translateX(6px); } 75% { transform: translateX(-3px); } }
.uv-dialog h2 { margin: 0 0 8px; font-size: 25px; font-weight: 700; line-height: 1.1; letter-spacing: -.01em; }
.uv-dialog p { margin: 0; color: #56524a; }
.uv-dialog label { display: block; margin: 16px 0 5px; font-weight: 700; }
.uv-dialog input { width: 100%; height: 46px; margin: 0; padding: 0 12px; border: 2.5px solid #141414; border-radius: 0; background: #fff; color: inherit; font: inherit; }
.uv-dialog input:focus { outline: 0; background: color-mix(in srgb, var(--_y) 22%, #fff); }
.uv-dialog code { padding: 2px 6px; background: color-mix(in srgb, var(--_y) 50%, #fff); font: 700 15px ui-monospace, Menlo, monospace; }
.uv-dialog-error { min-height: 23px; color: #d3321d !important; font-weight: 700; }
.uv-dialog-acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 22px; }
.uv-dialog-btn { margin: 0; padding: 10px 18px; border: 2.5px solid #141414; border-radius: 0; background: #fff; color: #141414; font: inherit; font-weight: 700; cursor: pointer; }
.uv-dialog-btn:hover:not(:disabled) { background: var(--uv-accent, #ffd43d); }
.uv-dialog-btn:focus-visible { outline: 2px solid #141414; outline-offset: 2px; }
.uv-dialog-btn[data-tone="dark"] { background: #141414; color: #fff; }
.uv-dialog-btn[data-tone="dark"]:hover:not(:disabled) { background: #3a3a3a; }
.uv-dialog-btn[data-tone="danger"] { background: #d3321d; color: #fff; }
.uv-dialog-btn[data-tone="danger"]:hover:not(:disabled) { background: #a92614; }
.uv-dialog-btn:disabled { border-color: #a9a59b; background: #e3e0d8; color: #77736a; cursor: not-allowed; }
@media (max-width: 480px) { .uv-dialog { box-shadow: 6px 6px 0 #141414; } }
@media (prefers-reduced-motion: reduce) { .uv-dialog { animation: none !important; } }
`;
const Style = () => <style href="uv-dialog-set" precedence="medium">{css}</style>;

export function DialogButton({ tone, ...props }: ComponentProps<"button"> & { tone?: "dark" | "danger" }) {
  return <><Style /><button type="button" className="uv-dialog-btn" data-tone={tone} {...props} /></>;
}
export const DialogActions = ({ children }: { children: ReactNode }) => <div className="uv-dialog-acts">{children}</div>;

type DialogProps = { open: boolean; onClose: () => void; title: ReactNode; children?: ReactNode; sticky?: boolean };

/** Its content is mounted only while it is open, so every opening starts fresh. */
export function Dialog({ open, onClose, title, children, sticky }: DialogProps) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const back = useRef<Element>(null);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current!;
    if (!el.open) {
      back.current = document.activeElement;
      el.showModal();
    }
    /* the browser gives the focus back on Escape; this covers your own setOpen(false) */
    const to = back.current as HTMLElement | null;
    return () => to?.focus();
  }, [open]);
  if (!open) return null;

  function outside(e: React.MouseEvent<HTMLDialogElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  }
  function onClick(e: React.MouseEvent<HTMLDialogElement>) {
    const el = e.currentTarget;
    if (!outside(e)) return;
    if (!sticky) return el.close();
    delete el.dataset.shake;
    void el.offsetWidth; /* restarts the animation */
    el.dataset.shake = "";
  }
  return (
    <dialog ref={dialog} className="uv-dialog" data-sticky={sticky || undefined} aria-labelledby={id} onClose={onClose} onClick={onClick} onMouseDown={(e) => { if (outside(e)) e.preventDefault(); /* keeps the focus where it was */ }}>
      <Style />
      <h2 id={id}>{title}</h2>
      {children}
    </dialog>
  );
}

/** For what can't be undone: the button unlocks once `phrase` is typed. Leave `phrase` out for a plain question. */
export function ConfirmDialog({
  onConfirm, phrase, action = "Delete", cancel = "Cancel", children, ...props
}: DialogProps & { onConfirm: () => void; phrase?: string; action?: string; cancel?: string }) {
  return (
    <Dialog sticky={Boolean(phrase)} {...props}>
      {children}
      <ConfirmBody phrase={phrase} action={action} cancel={cancel} onCancel={props.onClose} onConfirm={() => { onConfirm(); props.onClose(); }} />
    </Dialog>
  );
}
function ConfirmBody({ phrase, action, cancel, onCancel, onConfirm }: { phrase?: string; action: string; cancel: string; onCancel: () => void; onConfirm: () => void }) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const ready = !phrase || typed === phrase;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) onConfirm(); }}>
      {phrase ? (
        <>
          <label htmlFor={id}>Type <code>{phrase}</code> to confirm</label>
          <input id={id} autoFocus autoComplete="off" autoCapitalize="none" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
        </>
      ) : null}
      <DialogActions>
        <DialogButton onClick={onCancel}>{cancel}</DialogButton>
        <DialogButton type="submit" tone={phrase ? "danger" : "dark"} disabled={!ready}>{action}</DialogButton>
      </DialogActions>
    </form>
  );
}

function InviteForm({ onSent, onCancel }: { onSent: (email: string) => void; onCancel: () => void }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      noValidate
      onSubmit={(e) => { e.preventDefault(); if (/^\S+@\S+\.\S{2,}$/.test(email)) onSent(email); else setError(email ? "That doesn't look like an email address." : "Enter an email address."); }}
    >
      <label htmlFor="uv-invite">Email</label>
      <input id="uv-invite" type="email" autoFocus placeholder="name@company.com" value={email} aria-invalid={!!error} aria-describedby="uv-invite-error" onChange={(e) => { setEmail(e.target.value); setError(""); }} />
      <p id="uv-invite-error" role="alert" className="uv-dialog-error">{error}</p>
      <DialogActions><DialogButton onClick={onCancel}>Cancel</DialogButton><DialogButton type="submit" tone="dark">Send invite</DialogButton></DialogActions>
    </form>
  );
}

export default function DialogSetExample() {
  const [open, setOpen] = useState<"" | "leave" | "wipe" | "invite">("");
  const [log, setLog] = useState("");
  const close = () => setOpen("");
  return (
    <div style={{ padding: 32, background: "#ffd43d", color: "#141414", font: '16px/1.4 "Arial Narrow", "Roboto Condensed", Arial, sans-serif' }}>
      <h2 style={{ margin: "0 0 20px", font: '900 clamp(36px, 8vw, 60px)/.92 "Arial Black", Impact, sans-serif', letterSpacing: "-.045em" }}>Ask before<br />you leap.</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <DialogButton onClick={() => setOpen("leave")}>Question</DialogButton>
        <DialogButton onClick={() => setOpen("wipe")}>Delete</DialogButton>
        <DialogButton onClick={() => setOpen("invite")}>Short form</DialogButton>
      </div>
      <p role="status" style={{ minHeight: 24, margin: "18px 0 0", fontWeight: 700 }}>{log}</p>

      <ConfirmDialog open={open === "leave"} onClose={close} onConfirm={() => setLog("Draft saved. You left.")} title="Leave without publishing?" action="Leave" cancel="Keep writing">
        <p>Your draft stays here. Nobody else can see it until you publish.</p>
      </ConfirmDialog>
      <ConfirmDialog open={open === "wipe"} onClose={close} onConfirm={() => setLog("north-pier was deleted.")} title="Delete this project?" phrase="north-pier" action="Delete project">
        <p>This removes 48 files and 6 people&apos;s access. You can&apos;t undo it.</p>
      </ConfirmDialog>
      <Dialog open={open === "invite"} onClose={close} title="Invite someone">
        <p>They get an email with a link that works for 7 days.</p>
        <InviteForm onCancel={close} onSent={(email) => { setLog(`Invite sent to ${email}.`); close(); }} />
      </Dialog>
    </div>
  );
}
