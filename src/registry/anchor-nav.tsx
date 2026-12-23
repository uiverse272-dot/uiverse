"use client";

/**
 * Nav menu with no JavaScript. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <AnchorNav brand="Marrow" current="/new" items={[{ label: "New in", href: "/new" }, { label: "Shelves", links: shelves }]} />
 *
 * The sliding highlight is a CSS anchor and the panels are the browser's own popovers, so all of it
 * works before your scripts load: Escape or a click outside closes a panel, and it flips when there
 * is no room. Browsers without CSS anchors get a plain highlight and a centred panel.
 */
import { useId, type CSSProperties, type ReactNode } from "react";

const css = `
.uv-anav { --_pill: var(--uv-accent, #2b1440); --_on: var(--uv-on, #fffaf1); --_card: var(--uv-surface, #fffaf1); --_ink: var(--uv-ink, #2b1440); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_card)); --_r: var(--uv-radius, 18px); container-type: inline-size; color: var(--_ink); font: 16px/1.35 "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-anav, .uv-anav :where(*) { box-sizing: border-box; }
.uv-anav :where(*) { margin: 0; padding: 0; }
.uv-anav :where(a) { color: inherit; text-decoration: none; }
.uv-anav :where(button) { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-anav :where(svg) { display: block; }
.uv-anav :focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-anav-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; padding: 8px; border-radius: var(--_r); background: var(--_card); }
.uv-anav-brand { display: flex; align-items: center; min-height: 44px; margin-inline-end: auto; padding: 0 12px; border-radius: 12px; font: 700 21px/1 "Cooper Black", "Recoleta", "Rockwell", Georgia, serif; }
.uv-anav-menu { position: relative; display: flex; flex-wrap: wrap; list-style: none; }
.uv-anav-item { position: relative; z-index: 1; display: flex; align-items: center; min-height: 44px; padding: 0 15px; border-radius: 12px; font-weight: 600; white-space: nowrap; anchor-name: var(--_n, --uv-anav-none); transition: color .2s; }
.uv-anav button.uv-anav-item::after { content: ""; width: 7px; height: 7px; margin: -4px 0 0; margin-inline-start: 9px; border: solid currentColor; border-width: 0 2px 2px 0; transform: rotate(45deg); }
/* one item at a time takes the name --uv-anav-here, and the pill goes wherever that name is.
   Pointed at wins, then focused, then open, then the current page. */
.uv-anav-item:hover,
.uv-anav-menu:not(:has(.uv-anav-item:hover)) .uv-anav-item:focus-visible,
.uv-anav-menu:not(:has(.uv-anav-item:is(:hover, :focus-visible))) .uv-anav-item:has(+ :popover-open),
.uv-anav-menu:not(:has(.uv-anav-item:is(:hover, :focus-visible), :popover-open)) .uv-anav-item[aria-current] { color: var(--_on); anchor-name: var(--_n, --uv-anav-none), --uv-anav-here; }
.uv-anav-menu::before { content: ""; position: absolute; inset: anchor(--uv-anav-here top) anchor(--uv-anav-here right) anchor(--uv-anav-here bottom) anchor(--uv-anav-here left); border-radius: 12px; background: var(--_pill); transition: inset .35s cubic-bezier(.3, 1.2, .4, 1); }
.uv-anav-panel { position: fixed; inset: auto; position-anchor: var(--_n); position-area: block-end span-inline-end; position-try-fallbacks: flip-inline, flip-block, flip-inline flip-block; width: max-content; max-width: min(430px, calc(100vw - 28px)); max-height: calc(100dvh - 28px); margin: 12px 0; padding: 14px; overflow: auto; border: 0; border-radius: var(--_r); background: var(--_card); color: var(--_ink); font-weight: 400; box-shadow: 0 18px 44px #5d240038; opacity: 0; transform: translateY(-10px) scale(.97); transition: opacity .2s, transform .28s cubic-bezier(.2, 1.2, .4, 1), display .28s allow-discrete, overlay .28s allow-discrete; }
.uv-anav-panel:popover-open { opacity: 1; transform: none; }
@starting-style { .uv-anav-panel:popover-open { opacity: 0; transform: translateY(-10px) scale(.97); } }
.uv-anav-links { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.uv-anav-links a { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 9px; border-radius: 12px; transition: background-color .2s; }
.uv-anav-links a:is(:hover, :focus-visible) { background: color-mix(in srgb, #ff9d3c 20%, var(--_card)); }
.uv-anav-links a:focus-visible { outline-offset: -2px; }
.uv-anav-links svg { flex: none; width: 46px; height: 46px; }
.uv-anav-links b, .uv-anav-links small { display: block; }
.uv-anav-links small { color: var(--_soft); font-size: 14px; }
@supports not (position-area: block-end) {
  .uv-anav-panel { inset: 0; margin: auto; height: fit-content; }
  .uv-anav-menu::before { display: none; }
  .uv-anav-item:is(:hover, :focus-visible), .uv-anav-menu:not(:has(:hover)) .uv-anav-item[aria-current] { background: var(--_pill); color: var(--_on); }
}
@container (max-width: 560px) {
  .uv-anav-brand, .uv-anav-menu { width: 100%; }
  .uv-anav-menu { justify-content: space-between; }
  .uv-anav-item { padding: 0 7px; font-size: clamp(13px, 4cqi, 15px); }
  .uv-anav button.uv-anav-item::after { margin-inline-start: 6px; }
  .uv-anav-links { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) { .uv-anav *, .uv-anav ::before { transition: none !important; } }
`;

export type NavLink = { label: string; href: string; note?: string; icon?: ReactNode };
export type NavItem =
  | { label: string; href: string }
  /** a button that opens a panel of links */
  | { label: string; links: NavLink[] }
  /** a button that opens a panel of your own */
  | { label: string; panel: ReactNode };

export function AnchorNav({
  brand, home = "/", items, current, label = "Main",
}: {
  brand: ReactNode;
  home?: string;
  items: NavItem[];
  /** the href of the page you're on */
  current?: string;
  /** names the menu for screen readers */
  label?: string;
}) {
  const id = `uv-anav-${useId().replace(/\W/g, "")}`;
  return (
    <nav className="uv-anav" aria-label={label}>
      <style href="uv-anchor-nav" precedence="medium">{css}</style>
      <div className="uv-anav-bar">
        <a className="uv-anav-brand" href={home}>{brand}</a>
        <ul className="uv-anav-menu">
          {items.map((it, i) => {
            if ("href" in it) return <li key={it.label}><a className="uv-anav-item" href={it.href} aria-current={it.href === current ? "page" : undefined}>{it.label}</a></li>;
            return (
              <li key={it.label} style={{ "--_n": `--${id}-${i}` } as CSSProperties}>
                <button type="button" className="uv-anav-item" popoverTarget={`${id}-${i}`}>{it.label}</button>
                {/* a full page load closes the panel anyway; this is for client-side routers and #links */}
                <div id={`${id}-${i}`} popover="auto" className="uv-anav-panel" role="group" aria-label={it.label} onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.hidePopover()}>
                  {"panel" in it ? it.panel : (
                    <div className="uv-anav-links">
                      {it.links.map((l) => <a key={l.href} href={l.href}>{l.icon}<span><b>{l.label}</b>{l.note ? <small>{l.note}</small> : null}</span></a>)}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

const Tile = ({ fill, children }: { fill: string; children: ReactNode }) => <svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="10" fill={fill} />{children}</svg>;

/* an invented bookshop */
const shelves: NavLink[] = [
  { label: "Crime", note: "Somebody did it", href: "#crime", icon: <Tile fill="#2b1440"><circle cx="20" cy="20" r="9" fill="none" stroke="#ffcf9f" strokeWidth="4" /><path d="m27 27 9 9" stroke="#ffcf9f" strokeWidth="5" strokeLinecap="round" /></Tile> },
  { label: "Cooking", note: "Best read hungry", href: "#cooking", icon: <Tile fill="#e23d28"><path d="M9 22h28a14 13 0 0 1-28 0z" fill="#fffaf1" /><path d="M17 17q-3-4 0-8M24 17q-3-4 0-8M31 17q-3-4 0-8" fill="none" stroke="#fffaf1" strokeWidth="2.5" strokeLinecap="round" /></Tile> },
  { label: "Science", note: "How it all works", href: "#science", icon: <Tile fill="#1f6f8b"><circle cx="23" cy="23" r="9" fill="#ffd166" /><ellipse cx="23" cy="23" rx="17" ry="5" fill="none" stroke="#fffaf1" strokeWidth="2.5" transform="rotate(-20 23 23)" /></Tile> },
  { label: "Under tens", note: "Bears, mostly", href: "#kids", icon: <Tile fill="#ffb02e"><path d="M8 16a6 6 0 0 1 12-1q3-1 6 0a6 6 0 1 1 8 6 12 12 0 1 1-22 0 6 6 0 0 1-4-5z" fill="#2b1440" /><path d="M19 25h.01M27 25h.01" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></Tile> },
  { label: "Poems", note: "Short, not small", href: "#poems", icon: <Tile fill="#4f8a5b"><path d="M34 9C18 12 13 23 12 37c10-1 21-9 22-28z" fill="#fffaf1" /><path d="M12 37 27 19" stroke="#4f8a5b" strokeWidth="2.5" /></Tile> },
  { label: "Second-hand", note: "From £2", href: "#second-hand", icon: <Tile fill="#c98bb9"><path d="M12 12h9v24h-9zM23 15h7v21h-7z" fill="#2b1440" /><path d="m31 16 6-2 5 21-6 1z" fill="#fffaf1" /></Tile> },
];

export default function AnchorNavExample() {
  return (
    <div style={{ minHeight: 420, padding: "20px 6px", borderRadius: 18, background: "#ffcf9f" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <AnchorNav
          brand="Marrow" home="#home" current="#new"
          items={[
            { label: "New in", href: "#new" },
            { label: "Shelves", links: shelves },
            {
              label: "Visit",
              panel: (
                <div style={{ width: 240 }}>
                  <svg viewBox="0 0 240 110" aria-hidden="true" style={{ borderRadius: 10, marginBottom: 12 }}><path fill="#bfe0c8" d="M0 0h240v110H0z" /><path d="M0 74 240 40M70 0l26 110M170 0l22 110" stroke="#fffaf1" strokeWidth="12" /><path d="M0 100q80-20 240 0v10H0z" fill="#7cc0d8" /><path d="M134 24a15 15 0 0 1 15 15c0 12-15 25-15 25s-15-13-15-25a15 15 0 0 1 15-15z" fill="#e23d28" /><circle cx="134" cy="39" r="5" fill="#fffaf1" /></svg>
                  <b>14 Lantern Street</b>
                  <p style={{ marginBottom: 6, fontSize: 14 }}>Open every day until nine, with coffee until the milk runs out.</p>
                  <a href="#way" style={{ display: "inline-block", padding: "4px 0", fontWeight: 600, textDecoration: "underline" }}>Get directions</a>
                </div>
              ),
            },
            { label: "Book club", href: "#club" },
          ]}
        />
      </div>
    </div>
  );
}
