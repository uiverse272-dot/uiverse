"use client";

/**
 * Workspace sidebar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <WorkspaceSidebar name="Fieldwork" groups={groups} current="/orders" user={user} />
 *
 * Folds to a rail of icons, and starts folded on a phone. The folding is a checkbox and CSS, so it
 * works before your scripts load; labels stay readable to screen readers when folded.
 */
import type { ReactNode } from "react";

const css = `
.uv-swrk { --_a: var(--uv-accent, #3b5bdb); --_w: 256px; --_t: 1; --_turn: 0deg; position: relative; display: flex; flex-direction: column; flex: none; width: var(--_w); height: 100%; min-height: 0; border-inline-end: 1px solid #e3e1da; background: var(--uv-surface, #f7f6f2); color: var(--uv-ink, #23262d); font: 500 14.5px/1.3 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; overflow: hidden; transition: width .28s cubic-bezier(.3, .8, .3, 1); }
.uv-swrk, .uv-swrk :where(*) { box-sizing: border-box; }
.uv-swrk :where(*) { margin: 0; padding: 0; }
.uv-swrk :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-swrk :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-swrk :where(button, summary, select) { cursor: pointer; }
.uv-swrk :where(a) { color: inherit; text-decoration: none; }
.uv-swrk :where(ul, ol) { list-style: none; }
.uv-swrk :where(fieldset) { min-width: 0; border: 0; }
.uv-swrk :where(svg) { display: block; flex: none; }
.uv-swrk:has(> header :checked) { --_w: 64px; --_t: 0; --_turn: 180deg; }
.uv-swrk :focus-visible, .uv-swrk label:has(:focus-visible) { outline: 2px solid var(--_a); outline-offset: -2px; border-radius: 8px; }
.uv-swrk header { display: flex; align-items: center; gap: 10px; height: 64px; padding: 0 14px; white-space: nowrap; }
.uv-swrk-mark { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 9px; background: var(--_a); color: #fff; font-size: 17px; font-weight: 700; }
.uv-swrk header b { flex: 1; font-size: 16px; font-weight: 700; opacity: var(--_t); transition: opacity .2s; }
.uv-swrk header label { position: relative; display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 8px; cursor: pointer; }
.uv-swrk header label:hover { background: #e9e7df; }
.uv-swrk header input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-swrk svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.uv-swrk header label svg { width: 18px; rotate: var(--_turn); transition: rotate .28s; }
[dir="rtl"] .uv-swrk header label svg { scale: -1 1; }
/* folded, the button moves under the mark */
.uv-swrk:has(> header :checked) header { flex-direction: column; height: 100px; padding: 14px; }
.uv-swrk:has(> header :checked) header b { display: none; }
.uv-swrk nav { flex: 1; min-height: 0; padding: 4px 12px 16px; overflow: hidden auto; scrollbar-width: thin; }
.uv-swrk summary { display: flex; align-items: center; gap: 6px; height: 34px; margin-top: 10px; padding: 0 10px; color: #6a6c73; font-size: 13px; list-style: none; white-space: nowrap; opacity: var(--_t); transition: opacity .2s; }
.uv-swrk summary::-webkit-details-marker { display: none; }
.uv-swrk summary::after { content: ""; width: 5px; height: 5px; border: solid currentColor; border-width: 0 1.6px 1.6px 0; rotate: -45deg; transition: rotate .2s; }
.uv-swrk [open] > summary::after { rotate: 45deg; }
.uv-swrk nav a { display: flex; align-items: center; gap: 12px; height: 40px; padding: 0 10px; border-radius: 9px; white-space: nowrap; transition: background-color .12s; }
.uv-swrk nav a:hover { background: #ebe9e1; }
.uv-swrk nav a[aria-current] { background: #fff; box-shadow: 0 1px 2px rgb(40 36 20 / .16); color: var(--_a); font-weight: 600; }
.uv-swrk nav a span { flex: 1; opacity: var(--_t); transition: opacity .2s; }
.uv-swrk nav a em { padding: 2px 7px; border-radius: 99px; background: #e3e1d8; color: #4a4c52; font-size: 13px; font-style: normal; font-weight: 600; font-variant-numeric: tabular-nums; opacity: var(--_t); }
.uv-swrk nav a[aria-current] em { background: color-mix(in srgb, var(--_a) 14%, #fff); color: inherit; }
.uv-swrk footer { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-top: 1px solid #e3e1da; white-space: nowrap; }
.uv-swrk footer i { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; background: #f0c9a8; color: #5a2f10; font-size: 13px; font-style: normal; font-weight: 700; }
.uv-swrk footer div { opacity: var(--_t); transition: opacity .2s; }
.uv-swrk footer small { display: block; color: #6a6c73; font-size: 13px; }
/* on a phone the checkbox means the opposite: folded until it is ticked */
@media (max-width: 640px) {
  .uv-swrk { --_w: 64px; --_t: 0; --_turn: 180deg; }
  .uv-swrk:has(> header :checked) { --_w: 256px; --_t: 1; --_turn: 0deg; }
  .uv-swrk header { flex-direction: column; height: 100px; padding: 14px; }
  .uv-swrk header b { display: none; }
  .uv-swrk:has(> header :checked) header { flex-direction: row; height: 64px; padding: 0 14px; }
  .uv-swrk:has(> header :checked) header b { display: block; }
}
@media (prefers-reduced-motion: reduce) { .uv-swrk, .uv-swrk * { transition: none !important; } }
`;

export type SidebarItem = { label: string; href: string; icon: ReactNode; count?: number };

export function WorkspaceSidebar({
  name, groups, current, user, folded = false,
}: {
  name: string;
  groups: { title: string; items: SidebarItem[] }[];
  /** the href of the page you're on */
  current: string;
  user: { name: string; note: string };
  folded?: boolean;
}) {
  return (
    <aside className="uv-swrk" aria-label={name}>
      <style href="uv-sidebar-workspace" precedence="medium">{css}</style>
      <header>
        <span className="uv-swrk-mark" aria-hidden="true">{name[0]}</span>
        <b>{name}</b>
        <label title="Fold or unfold the sidebar">
          <input type="checkbox" aria-label="Fold or unfold the sidebar" defaultChecked={folded} />
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 6l-6 6 6 6M19 6l-6 6 6 6" /></svg>
        </label>
      </header>
      <nav aria-label="Main">
        {groups.map((g) => (
          <details key={g.title} open>
            <summary>{g.title}</summary>
            <ul>
              {g.items.map((it) => (
                <li key={it.href}>
                  <a href={it.href} title={it.label} aria-current={it.href === current ? "page" : undefined}>
                    {it.icon}<span>{it.label}</span>{it.count ? <em>{it.count}</em> : null}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
      <footer>
        <i aria-hidden="true">{user.name.split(" ").map((w) => w[0]).join("")}</i>
        <div>{user.name}<small>{user.note}</small></div>
      </footer>
    </aside>
  );
}

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const item = (label: string, d: string, count?: number): SidebarItem => ({ label, href: `#${label.toLowerCase().replaceAll(" ", "-")}`, icon: <Icon d={d} />, count });

export default function WorkspaceSidebarExample() {
  return (
    <div style={{ display: "flex", height: "100vh", minHeight: 480, background: "#fff", color: "#23262d", font: '15px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif' }}>
      <WorkspaceSidebar
        name="Fieldwork" current="#orders" user={{ name: "Rana Aziz", note: "Two farms" }}
        groups={[
          { title: "Today", items: [item("Overview", "M4 11l8-7 8 7v9h-5v-6H9v6H4z"), item("Orders", "M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0", 12), item("Deliveries", "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", 3)] },
          { title: "The farm", items: [item("Beds", "M4 20V9M9 20V5M14 20v-9M19 20V7M3 20h18"), item("Harvest log", "M6 3h9l4 4v14H6zM9 12h7M9 16h7"), item("Weather", "M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1A4.5 4.5 0 0 1 17 18z")] },
          { title: "Account", items: [item("People", "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5"), item("Settings", "M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4")] },
        ]}
      />
      <main style={{ flex: 1, minWidth: 0, padding: 32 }}>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: "-.02em" }}>Orders</h1>
        <p style={{ margin: "4px 0 24px", color: "#6a6c73" }}>12 to pack before Friday.</p>
        {["#f1efe8", "#f5f4ee", "#f8f7f3", "#fbfaf8"].map((c) => <div key={c} style={{ height: 72, marginBottom: 12, borderRadius: 12, background: c }} />)}
      </main>
    </div>
  );
}
