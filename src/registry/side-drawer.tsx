"use client";

/**
 * Drawer that becomes a sheet. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Drawer open={open} onClose={() => setOpen(false)} title="Booking" footer={<button>Save</button>}>…</Drawer>
 *
 * Slides in from the side; on a phone it rises from the bottom and can be flicked away. It is a
 * native modal dialog, so focus stays inside and returns when it closes. Return false from
 * `onClose` to keep it open, for example while a form has unsaved changes.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const css = `
.uv-drawer, .uv-drawer * { box-sizing: border-box; }
.uv-drawer { position: fixed; inset-block: 10px; inset-inline: auto 10px; width: min(390px, calc(100vw - 20px)); height: auto; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 16px; overflow: hidden; background: var(--uv-surface, #f4efe4); color: var(--uv-ink, #14202f); transform: translate(calc(100% + 20px), 0); transition: transform .42s cubic-bezier(.2, .8, .2, 1), overlay .42s allow-discrete, display .42s allow-discrete; }
.uv-drawer[open] { display: grid; grid-template-rows: auto 1fr auto; transform: translate(var(--dx, 0), var(--dy, 0)); }
@starting-style { .uv-drawer[open] { transform: translate(calc(100% + 20px), 0); } }
.uv-drawer:dir(rtl) { transform: translate(calc(-100% - 20px), 0); }
.uv-drawer[open]:dir(rtl) { transform: translate(var(--dx, 0), var(--dy, 0)); }
.uv-drawer[data-drag] { transition: none; }
.uv-drawer::backdrop { background: #050c1699; opacity: 0; transition: opacity .3s, overlay .3s allow-discrete, display .3s allow-discrete; }
.uv-drawer[open]::backdrop { opacity: 1; }
@starting-style { .uv-drawer[open]::backdrop { opacity: 0; } }
.uv-drawer header { display: flex; align-items: start; justify-content: space-between; gap: 12px; padding: 20px 22px 14px; padding-inline-end: 14px; touch-action: none; }
.uv-drawer h2 { margin: 0; font-size: 24px; font-weight: 500; line-height: 1.15; }
.uv-drawer header p { margin: 0; opacity: .7; }
.uv-drawer-x { flex: none; display: grid; place-items: center; width: 40px; height: 40px; margin: 0; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; }
.uv-drawer-x:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
.uv-drawer-x svg { width: 18px; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.uv-drawer-body { overflow: auto; padding: 0 22px 18px; overscroll-behavior: contain; }
.uv-drawer footer { display: flex; gap: 10px; padding: 14px 22px 18px; border-top: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
.uv-drawer footer > * { flex: 1; }
@media (max-width: 600px) {
  .uv-drawer { inset: auto 0 0; width: 100%; max-height: 88dvh; border-radius: 20px 20px 0 0; }
  .uv-drawer, .uv-drawer:dir(rtl) { transform: translate(0, 105%); }
  @starting-style { .uv-drawer[open] { transform: translate(0, 105%); } }
  .uv-drawer header { padding-top: 26px; }
  .uv-drawer header::before { content: ""; position: absolute; top: 8px; left: 50%; width: 40px; height: 4px; margin-left: -20px; border-radius: 2px; background: color-mix(in srgb, currentColor 30%, transparent); }
}
@media (prefers-reduced-motion: reduce) { .uv-drawer, .uv-drawer::backdrop { transition: none; } }
`;

export function Drawer({
  open, onClose, title, subtitle, footer, children, closeLabel = "Close",
}: {
  open: boolean;
  onClose: () => void | false;
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current!;
    if (open && !el.open) {
      el.removeAttribute("style");
      el.showModal();
    } else if (!open && el.open) el.close();
  }, [open]);

  /* drag the header: sideways on a wide screen, down on a phone */
  function drag(e: React.PointerEvent<HTMLElement>) {
    if ((e.target as Element).closest("button")) return;
    const el = dialog.current!, head = e.currentTarget, start = e.timeStamp;
    const down = matchMedia("(max-width: 600px)").matches;
    const sign = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const from = down ? e.clientY : e.clientX;
    let d = 0;
    head.setPointerCapture(e.pointerId);
    el.dataset.drag = "";
    const move = (m: PointerEvent) => {
      d = down ? Math.max(0, m.clientY - from) : Math.max(0, (m.clientX - from) * sign);
      el.style.setProperty(down ? "--dy" : "--dx", `${down ? d : d * sign}px`);
    };
    const end = (m: PointerEvent) => {
      head.removeEventListener("pointermove", move);
      delete el.dataset.drag;
      const flicked = d > 130 || (d > 20 && d / (m.timeStamp - start) > 0.6);
      if (!flicked || onClose() === false) el.removeAttribute("style");
    };
    head.addEventListener("pointermove", move);
    head.addEventListener("lostpointercapture", end as EventListener, { once: true });
  }

  return (
    <>
      <style href="uv-side-drawer" precedence="medium">{css}</style>
      <dialog
        ref={dialog}
        className="uv-drawer"
        aria-labelledby={id}
        onCancel={(e) => { e.preventDefault(); onClose(); }}
        onClick={(e) => { /* a click on the backdrop lands on the dialog itself */
          if (e.target !== e.currentTarget) return;
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
        }}
      >
        <header onPointerDown={drag}>
          <div><h2 id={id}>{title}</h2>{subtitle ? <p>{subtitle}</p> : null}</div>
          <button type="button" className="uv-drawer-x" aria-label={closeLabel} onClick={() => onClose()}><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </header>
        <div className="uv-drawer-body">{children}</div>
        {footer ? <footer>{footer}</footer> : null}
      </dialog>
    </>
  );
}

const stays = [
  { who: "Salma Idris", when: "Tue 9 May", cabin: "Fir cabin", nights: 3, note: "Bringing a small dog." },
  { who: "The Okafors", when: "Wed 10 May", cabin: "Lake house", nights: 5, note: "" },
  { who: "Jonas Lind", when: "Fri 12 May", cabin: "Ridge hut", nights: 2, note: "Late arrival. Leave the porch light on." },
];

export default function SideDrawerExample() {
  const [notes, setNotes] = useState(stays.map((s) => s.note));
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const dirty = open && draft !== notes[at];
  const stay = stays[at];
  const button = { height: 44, border: 0, borderRadius: 10, background: "#14202f", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" } as const;
  return (
    <div style={{ maxWidth: 620, padding: 26, borderRadius: 16, background: "#0e1c2f", color: "#e9eef5", font: '15px/1.4 "Optima", "Candara", "Segoe UI", system-ui, sans-serif' }}>
      <h2 style={{ margin: "0 0 14px", fontSize: 26, fontWeight: 500 }}>Arrivals this week</h2>
      {stays.map((s, i) => (
        <button
          key={s.who} type="button" onClick={() => { setAt(i); setDraft(notes[i]); setOpen(true); }}
          style={{ display: "block", width: "100%", marginBottom: 8, padding: "13px 16px", border: 0, borderRadius: 12, background: "#14263d", color: "inherit", font: "inherit", textAlign: "start", cursor: "pointer" }}
        >
          <b>{s.who}</b><br /><span style={{ color: "#9fb0c5" }}>{s.cabin}, {s.nights} nights</span>
        </button>
      ))}
      <Drawer
        open={open} title={stay.who} subtitle={`${stay.when}, ${stay.cabin}`}
        onClose={() => { if (dirty && !window.confirm("Discard your note?")) return false; setOpen(false); }}
        footer={<button type="button" style={{ ...button, opacity: dirty ? 1 : 0.4 }} disabled={!dirty} onClick={() => setNotes(notes.map((n, i) => (i === at ? draft : n)))}>Save note</button>}
      >
        <p>Staying {stay.nights} nights. The key code is {4100 + at * 137}.</p>
        <label style={{ display: "grid", gap: 6, fontWeight: 600 }}>
          Note for the team
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} style={{ padding: "10px 12px", border: "1px solid #b9ae97", borderRadius: 10, background: "#fffdf8", font: "inherit", fontWeight: 400 }} />
        </label>
      </Drawer>
    </div>
  );
}
