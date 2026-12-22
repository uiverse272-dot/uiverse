"use client";

/**
 * Button set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Button variant="tint" size="sm">Save draft</Button>
 *   <AsyncButton onAction={() => deploy()} pending="Deploying" done="Live">Deploy</AsyncButton>
 *   <HoldButton onConfirm={remove}>Hold to delete</HoldButton>
 *
 * Set --uv-accent, --uv-on and --uv-radius on any parent to restyle every button inside it.
 */
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

const css = `
.uv-btn { --_a: var(--uv-accent, #1f6b45); --_h: 40px; position: relative; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: var(--_h); margin: 0; padding: 0 calc(var(--_h) * .42); border: 0; border-radius: var(--uv-radius, 10px); background: none; color: inherit; font: inherit; font-size: 14px; font-weight: 600; white-space: nowrap; user-select: none; cursor: pointer; transition: background .15s, color .15s, transform .12s, box-shadow .15s; }
.uv-btn:active:not(:disabled) { transform: translateY(1px); }
.uv-btn:disabled { opacity: .45; cursor: not-allowed; }
.uv-btn:focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-btn svg { width: 17px; height: 17px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.uv-btn[data-size="sm"] { --_h: 32px; font-size: 13px; }
.uv-btn[data-size="lg"] { --_h: 48px; font-size: 16px; }
.uv-btn[data-icon] { width: var(--_h); padding: 0; }
.uv-btn[data-variant="solid"] { background: var(--_a); color: var(--uv-on, #fff); }
.uv-btn[data-variant="solid"]:hover:not(:disabled) { background: color-mix(in srgb, var(--_a) 86%, #000); }
.uv-btn[data-variant="tint"] { background: color-mix(in srgb, var(--_a) 14%, transparent); color: color-mix(in srgb, var(--_a) 80%, #000); }
.uv-btn[data-variant="tint"]:hover:not(:disabled) { background: color-mix(in srgb, var(--_a) 22%, transparent); }
.uv-btn[data-variant="outline"] { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, currentColor 22%, transparent); }
.uv-btn[data-variant="outline"]:hover:not(:disabled) { box-shadow: inset 0 0 0 1.5px currentColor; }
.uv-btn[data-variant="ghost"]:hover:not(:disabled) { background: color-mix(in srgb, currentColor 8%, transparent); }
.uv-btn[data-variant="link"] { padding: 0 2px; text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
.uv-btn[data-variant="link"]:hover { text-decoration-thickness: 2px; }

/* the three labels share one grid cell, so the width never jumps */
.uv-btn-async { display: inline-grid; }
.uv-btn-async > span { grid-area: 1 / 1; display: inline-flex; gap: 8px; align-items: center; justify-content: center; opacity: 0; transform: translateY(6px); transition: opacity .18s, transform .18s; }
.uv-btn-async > [data-on] { opacity: 1; transform: none; }
.uv-btn-spin { width: 15px; height: 15px; box-sizing: border-box; border-radius: 50%; border: 2px solid; border-right-color: transparent; animation: uv-btn-spin .7s linear infinite; }
@keyframes uv-btn-spin { to { transform: rotate(1turn); } }

.uv-btn-hold { --_a: #b93424; color: #a32a1c; box-shadow: inset 0 0 0 1.5px #d9a79f; overflow: hidden; touch-action: none; }
.uv-btn-hold::before { content: ""; position: absolute; inset: 0; background: var(--_a); transform: scaleX(0); transform-origin: left; transition: transform .25s ease-out; }
.uv-btn-hold[data-on]::before { transform: scaleX(1); transition: transform var(--_ms) linear; }
.uv-btn-hold span { position: relative; transition: color .3s; }
.uv-btn-hold[data-on] span { color: #fff; }

.uv-btn-split { position: relative; display: inline-flex; gap: 1px; }
.uv-btn-split > .uv-btn:first-child { border-start-end-radius: 0; border-end-end-radius: 0; }
.uv-btn-split > .uv-btn:nth-child(2) { border-start-start-radius: 0; border-end-start-radius: 0; width: 36px; }
.uv-btn-menu { position: absolute; top: calc(100% + 6px); inset-inline-start: 0; z-index: 5; box-sizing: border-box; min-width: 200px; padding: 5px; background: #fff; color: #16211b; border-radius: 10px; box-shadow: 0 0 0 1px #16211b22, 0 14px 30px -12px #16211b55; }
.uv-btn-menu button { display: block; width: 100%; margin: 0; padding: 8px 10px; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; font-size: 14px; text-align: start; cursor: pointer; }
.uv-btn-menu button:hover, .uv-btn-menu button:focus-visible { background: #e9ece6; outline: 0; }

.uv-btn-group { display: inline-flex; overflow: hidden; border-radius: var(--uv-radius, 10px); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, currentColor 22%, transparent); }
.uv-btn-group .uv-btn { border-radius: 0; }
.uv-btn-group .uv-btn + .uv-btn { border-inline-start: 1.5px solid color-mix(in srgb, currentColor 22%, transparent); }
.uv-btn-group .uv-btn[aria-pressed="true"] { background: #16211b; color: #fff; }
.uv-btn-group .uv-btn:focus-visible { outline-offset: -3px; }
@media (prefers-reduced-motion: reduce) { .uv-btn, .uv-btn * { transition: none !important; animation: none !important; } }
`;
const Style = () => <style href="uv-button-kit" precedence="medium">{css}</style>;

type ButtonProps = ComponentProps<"button"> & {
  variant?: "solid" | "tint" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  /** a square button that holds only an icon: give it an aria-label */
  icon?: boolean;
};

export function Button({ variant = "solid", size = "md", icon, className = "", type = "button", ...props }: ButtonProps) {
  return (
    <>
      <Style />
      <button type={type} data-variant={variant} data-size={size} data-icon={icon || undefined} className={`uv-btn ${className}`} {...props} />
    </>
  );
}

/** Runs `onAction`, shows `pending` until its promise settles, then `done` for a moment. */
export function AsyncButton({
  onAction, pending, done, children, className = "", ...props
}: Omit<ButtonProps, "onClick" | "icon"> & { onAction: () => Promise<unknown>; pending: ReactNode; done: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    if (state !== "idle") return;
    setState("busy");
    try {
      await onAction();
      setState("done");
      timer.current = setTimeout(() => setState("idle"), 1600);
    } catch (error) {
      setState("idle");
      throw error;
    }
  }
  const at = (s: typeof state) => ({ "data-on": state === s || undefined, "aria-hidden": state !== s });
  return (
    <Button className={`uv-btn-async ${className}`} onClick={run} aria-busy={state === "busy"} aria-live="polite" {...props}>
      <span {...at("idle")}>{children}</span>
      <span {...at("busy")}><i className="uv-btn-spin" />{pending}</span>
      <span {...at("done")}><svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg>{done}</span>
    </Button>
  );
}

/** Must be held, by pointer or with Space or Enter, for `ms` before it calls `onConfirm`. */
export function HoldButton({
  onConfirm, ms = 900, children, className = "", style, ...props
}: Omit<ButtonProps, "onClick" | "variant" | "icon"> & { onConfirm: () => void; ms?: number }) {
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => {
    if (on) return;
    setOn(true);
    timer.current = setTimeout(() => { setOn(false); onConfirm(); }, ms);
  };
  const stop = () => { clearTimeout(timer.current); setOn(false); };
  return (
    <Button
      variant="ghost"
      className={`uv-btn-hold ${className}`}
      style={{ "--_ms": `${ms}ms`, ...style } as React.CSSProperties}
      data-on={on || undefined}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={stop}
      {...props}
    >
      <span>{children}</span>
    </Button>
  );
}

/** A main action with its alternatives behind an arrow. Picking one makes it the main action. */
export function SplitButton({ options, label = "More options", onRun }: { options: string[]; label?: string; onRun?: (option: string) => void }) {
  const [main, setMain] = useState(options[0]);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const arrow = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  const close = () => { setOpen(false); arrow.current?.focus(); };
  return (
    <div className="uv-btn-split" ref={root} onKeyDown={(e) => e.key === "Escape" && open && close()}>
      <Button onClick={() => onRun?.(main)}>{main}</Button>
      <Button icon ref={arrow} aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></svg>
      </Button>
      {open ? (
        <div
          className="uv-btn-menu"
          role="menu"
          onKeyDown={(e) => {
            const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!step) return;
            e.preventDefault();
            const all = [...e.currentTarget.querySelectorAll("button")];
            const i = all.indexOf(document.activeElement as HTMLButtonElement);
            all[(i + step + all.length) % all.length].focus();
          }}
        >
          {options.map((o, i) => (
            <button key={o} type="button" role="menuitem" autoFocus={i === 0} onClick={() => { setMain(o); close(); }}>{o}</button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** One choice out of a few, as joined buttons. */
export function ButtonGroup({ options, value, onChange, label }: { options: string[]; value: string; onChange: (value: string) => void; label: string }) {
  return (
    <div className="uv-btn-group" role="group" aria-label={label}>
      {options.map((o) => (
        <Button key={o} variant="ghost" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</Button>
      ))}
    </div>
  );
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function ButtonKitExample() {
  const [view, setView] = useState("Day");
  const [deleted, setDeleted] = useState(false);
  const row = { display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" } as const;
  return (
    <div style={{ display: "grid", gap: 18, padding: 28, maxWidth: 700, borderRadius: 20, background: "#fbfcf9", color: "#16211b", font: '14px/1.4 "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <div style={row}>
        <Button>Publish</Button>
        <Button variant="tint">Save draft</Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="link">Learn more</Button>
      </div>
      <div style={row}>
        <Button size="sm">Small</Button>
        <Button>Medium</Button>
        <Button size="lg">Large</Button>
        <Button variant="outline" icon aria-label="Add"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg></Button>
        <Button disabled>Disabled</Button>
      </div>
      <div style={row}>
        <AsyncButton onAction={() => wait(1400)} pending="Deploying" done="Live">Deploy</AsyncButton>
        <HoldButton onConfirm={() => setDeleted(!deleted)}>{deleted ? "Hold to restore" : "Hold to delete"}</HoldButton>
      </div>
      <div style={row}>
        <SplitButton options={["Merge", "Squash and merge", "Rebase and merge"]} label="Merge options" />
        <ButtonGroup label="View" options={["Day", "Week", "Month"]} value={view} onChange={setView} />
      </div>
    </div>
  );
}
