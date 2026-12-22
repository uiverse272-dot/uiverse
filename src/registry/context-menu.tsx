"use client";

/**
 * Right-click menu. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ContextMenu items={[{ label: "Copy", keys: "⌘C", onSelect: copy }, "-", { label: "Move to", items: [...] }]}>
 *     <div tabIndex={0}>Right-click me</div>
 *   </ContextMenu>
 *
 * Opens on right-click, long-press or the keyboard's menu key, stays inside the window, and moves
 * with the arrow keys.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const css = `
.uv-ctx { --_a: var(--uv-accent, #0a5f8c); position: fixed; z-index: 1000; box-sizing: border-box; min-width: 218px; padding: 5px; border-radius: 10px; background: #fdfefe; color: #18252e; font: 14px/1.3 "Segoe UI", "Helvetica Neue", system-ui, sans-serif; box-shadow: 0 0 0 1px #18252e1f, 0 16px 40px -12px #18252e66; animation: uv-ctx-in .12s ease-out; user-select: none; }
@keyframes uv-ctx-in { from { opacity: 0; transform: scale(.96); } }
.uv-ctx button { box-sizing: border-box; display: grid; grid-template-columns: 18px 1fr auto; align-items: center; gap: 8px; width: 100%; height: 32px; margin: 0; padding: 0 9px 0 6px; border: 0; border-radius: 6px; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.uv-ctx button:focus, .uv-ctx button[aria-expanded="true"] { background: var(--_a); color: #fff; outline: 0; }
.uv-ctx button:disabled { color: #97a5af; cursor: default; }
.uv-ctx button[data-danger] { color: #ab2a1c; }
.uv-ctx button[data-danger]:focus { background: #ab2a1c; color: #fff; }
.uv-ctx kbd { font: inherit; font-size: 13px; opacity: .65; }
.uv-ctx hr { height: 1px; margin: 5px 8px; border: 0; background: #c3ced6; }
.uv-ctx svg { display: block; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
@media (prefers-reduced-motion: reduce) { .uv-ctx { animation: none; } }
`;

export type MenuItem =
  | "-"
  | { label: string; onSelect?: () => void; keys?: string; /** shows a tick, for an option that is on */ checked?: boolean; disabled?: boolean; danger?: boolean; items?: MenuItem[] };

/** Where a menu opens: its corner, and for a submenu the left edge to open from when the right has no room. */
type Spot = { x: number; y: number; left?: number };

function Menu({ items, spot, onClose, onBack }: { items: MenuItem[]; spot: Spot; onClose: () => void; onBack?: () => void }) {
  const menu = useRef<HTMLDivElement>(null);
  const [sub, setSub] = useState<{ at: number; spot: Spot } | null>(null);

  /* measured before paint: flip away from an edge instead of spilling over it */
  useLayoutEffect(() => {
    const el = menu.current!;
    const { offsetWidth: w, offsetHeight: h } = el;
    el.style.left = `${Math.max(8, spot.x + w > innerWidth - 8 ? (spot.left ?? spot.x) - w : spot.x)}px`;
    el.style.top = `${Math.max(8, Math.min(spot.y, innerHeight - h - 8))}px`;
    el.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  }, [spot]);

  function openSub(at: number, button: HTMLElement) {
    const r = button.getBoundingClientRect();
    setSub({ at, spot: { x: r.right + 2, y: r.top - 5, left: r.left - 2 } });
  }
  function onKeyDown(e: React.KeyboardEvent) {
    if (!menu.current!.contains(e.target as Node)) return; /* bubbled out of the submenu's portal */
    e.stopPropagation();
    const all = [...menu.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")];
    const i = all.indexOf(document.activeElement as HTMLButtonElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); all[(i + step + all.length) % all.length].focus(); }
    else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); onClose(); }
    else if (e.key === "ArrowLeft" && onBack) onBack();
    else if (e.key === "ArrowRight" && all[i]?.getAttribute("aria-haspopup")) all[i].click();
  }
  return createPortal(
    <>
      <div className="uv-ctx" role="menu" ref={menu} onKeyDown={onKeyDown} onContextMenu={(e) => e.preventDefault()}>
        {items.map((item, i) => {
          if (item === "-") return <hr key={i} />;
          const kids = item.items;
          return (
            <button
              key={i} type="button" disabled={item.disabled} data-danger={item.danger || undefined}
              role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={item.checked}
              aria-haspopup={kids ? "menu" : undefined} aria-expanded={kids ? sub?.at === i : undefined}
              onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; e.currentTarget.focus(); if (kids) openSub(i, e.currentTarget); else setSub(null); }}
              onClick={(e) => { if (kids) return openSub(i, e.currentTarget); onClose(); item.onSelect?.(); }}
            >
              <span>{item.checked ? <svg viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" /></svg> : null}</span>
              {item.label}
              {kids ? <svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6" /></svg> : <kbd>{item.keys}</kbd>}
            </button>
          );
        })}
      </div>
      {sub ? (
        <Menu
          key={sub.at} items={(items[sub.at] as Exclude<MenuItem, "-">).items!} spot={sub.spot} onClose={onClose}
          onBack={() => { setSub(null); menu.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus(); }}
        />
      ) : null}
    </>,
    document.body,
  );
}

export function ContextMenu({ items, children }: { items: MenuItem[]; children: ReactNode }) {
  const [spot, setSpot] = useState<Spot | null>(null);
  const back = useRef<HTMLElement | null>(null);
  const press = useRef<ReturnType<typeof setTimeout>>(undefined);
  const close = () => { setSpot(null); back.current?.focus({ preventScroll: true }); };
  const cancel = () => clearTimeout(press.current);

  useEffect(() => {
    if (!spot) return;
    const away = (e: Event) => { if (!(e.target as Element).closest?.(".uv-ctx")) setSpot(null); };
    const gone = () => setSpot(null);
    document.addEventListener("pointerdown", away);
    addEventListener("resize", gone);
    addEventListener("blur", gone);
    return () => { document.removeEventListener("pointerdown", away); removeEventListener("resize", gone); removeEventListener("blur", gone); };
  }, [spot]);

  function open(x: number, y: number) {
    back.current = document.activeElement as HTMLElement;
    setSpot({ x, y });
  }
  return (
    <>
      <style href="uv-context-menu" precedence="medium">{css}</style>
      <div
        style={{ display: "contents" }}
        onContextMenu={(e) => {
          e.preventDefault();
          /* the menu key reports no position: open beside the focused element */
          const r = e.clientX || e.clientY ? null : (e.target as Element).getBoundingClientRect();
          open(r ? r.right : e.clientX, r ? r.top : e.clientY);
        }}
        onPointerDown={(e) => { cancel(); if (e.pointerType === "touch") { const { clientX: x, clientY: y } = e; press.current = setTimeout(() => open(x, y), 480); } }}
        onPointerMove={(e) => { if (Math.hypot(e.movementX, e.movementY) > 4) cancel(); }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
      >
        {children}
      </div>
      {spot ? <Menu items={items} spot={spot} onClose={close} /> : null}
    </>
  );
}

const colours = { Teal: "#1d8a80", Coral: "#e8694a", Mustard: "#e0a526", Plum: "#7a4a83" };

export default function ContextMenuExample() {
  const [colour, setColour] = useState<keyof typeof colours>("Teal");
  const [locked, setLocked] = useState(false);
  const [note, setNote] = useState("Right-click or long-press the shape");
  return (
    <div style={{ display: "grid", placeItems: "center", gap: 24, padding: 48, borderRadius: 12, background: "#dce4ea", color: "#18252e", font: '14px/1.3 "Segoe UI", "Helvetica Neue", system-ui, sans-serif' }}>
      <ContextMenu
        items={[
          { label: "Copy", keys: "⌘C", onSelect: () => setNote("Copied") },
          { label: "Duplicate", keys: "⌘D", onSelect: () => setNote("Duplicated") },
          "-",
          { label: "Colour", items: (Object.keys(colours) as (keyof typeof colours)[]).map((c) => ({ label: c, checked: c === colour, onSelect: () => setColour(c) })) },
          { label: "Lock position", checked: locked, onSelect: () => setLocked(!locked) },
          "-",
          { label: "Delete", keys: "⌫", danger: true, disabled: locked, onSelect: () => setNote("Deleted") },
        ]}
      >
        <button type="button" aria-label="Arch" aria-haspopup="menu" style={{ padding: 0, border: 0, background: "none", touchAction: "manipulation", WebkitTouchCallout: "none" }}>
          <svg width="160" height="160" viewBox="0 0 100 100" fill={colours[colour]}><path d="M0 100V50a50 50 0 0 1 100 0v50H72V50a22 22 0 0 0-44 0v50Z" /></svg>
        </button>
      </ContextMenu>
      <p role="status" style={{ margin: 0 }}>{note}</p>
    </div>
  );
}
