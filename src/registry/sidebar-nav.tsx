"use client";

/**
 * App sidebar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <AppSidebar items={items} groups={groups} current="/issues" workspaces={spaces} workspace="helm" onWorkspaceChange={setSpace} user={{ name }} status={status} onStatusChange={setStatus} open={open} onOpenChange={setOpen} />
 *
 * Collapses to a rail of icons: labels become tooltips and groups become menus. In a window under
 * 760px it is a drawer instead, opened with <SidebarButton>. The marker follows the current page, or
 * the group it is folded into. Without CSS anchors it does not slide, and menus open mid-screen.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

const css = `
.uv-rail { --_a: var(--uv-accent, #f0b44c); --_on: var(--uv-on, #1a1712); --_bg: var(--uv-surface, #141413); --_ink: var(--uv-ink, #ebe8e2); --_soft: color-mix(in srgb, var(--_ink) 72%, var(--_bg)); --_dim: color-mix(in srgb, var(--_ink) 58%, var(--_bg)); --_2: color-mix(in srgb, var(--_ink) 5%, var(--_bg)); --_3: color-mix(in srgb, var(--_ink) 9%, var(--_bg)); --_ease: cubic-bezier(.2, .8, .2, 1); --_h: 34px; display: flex; flex-direction: column; flex: none; width: 252px; height: 100%; min-height: 0; margin: 0; padding: 0; border: 0; background: var(--_bg); color: var(--_ink); font: 13.5px/1.4 "Helvetica Neue", system-ui, "Segoe UI", Arial, sans-serif; font-variant-numeric: tabular-nums; }
.uv-rail, .uv-rail :where(*) { box-sizing: border-box; }
.uv-rail :where(*) { margin: 0; padding: 0; }
.uv-rail :where(a) { color: inherit; text-decoration: none; }
.uv-rail :where(button) { border: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; }
.uv-rail :where(ul) { list-style: none; }
.uv-rail :where(svg) { display: block; flex: none; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.uv-rail :focus-visible { outline: 2px solid var(--_a); outline-offset: -2px; }
aside.uv-rail { position: relative; z-index: 20; transition: width .24s var(--_ease); }
aside.uv-rail[data-rail] { width: 64px; }
/* each button and its tooltip or menu find each other by name inside one cell */
.uv-rail-cell { min-width: 0; anchor-scope: --uv-rail-it; }
.uv-rail-row { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; height: var(--_h); padding-block: 0; padding-inline: 15px 10px; border-radius: 8px; color: var(--_soft); white-space: nowrap; anchor-name: --uv-rail-it; transition: color .15s, background-color .15s; }
.uv-rail-row:hover { background: var(--_2); color: var(--_ink); }
.uv-rail-row[data-now] { color: var(--_ink); anchor-name: --uv-rail-it, --uv-rail-now; }
.uv-rail-row > i { display: grid; place-items: center; flex: none; width: 18px; font-style: normal; }
.uv-rail-lbl { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.uv-rail-n { min-width: 20px; padding: 0 6px; border-radius: 10px; background: var(--_3); font-size: 11.5px; line-height: 18px; text-align: center; }
[aria-current] > .uv-rail-n { background: var(--_a); color: var(--_on); font-weight: 650; }
.uv-rail-row > .uv-rail-end { width: 14px; height: 14px; transition: rotate .2s var(--_ease); }
[aria-expanded="false"] > .uv-rail-end { rotate: -90deg; }
[aria-expanded="false"]:dir(rtl) > .uv-rail-end { rotate: 90deg; }
.uv-rail-head { display: flex; align-items: center; gap: 4px; padding: 12px 8px 8px; }
.uv-rail-head > .uv-rail-cell { flex: 1; }
.uv-rail .uv-rail-ws { height: 40px; padding-inline: 8px; gap: 10px; color: var(--_ink); font-size: 14px; font-weight: 650; }
.uv-rail-tile { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: 7px; background: var(--_c); color: #1a1712; font-size: 11px; font-weight: 700; }
.uv-rail .uv-rail-ib { justify-content: center; flex: none; width: 36px; height: 36px; padding: 0; }
.uv-rail-ib svg:dir(rtl) { scale: -1 1; }
.uv-rail-find { padding: 0 8px 8px; }
.uv-rail-find .uv-rail-row { border: 1px solid var(--_3); }
.uv-rail nav { position: relative; flex: 1; min-height: 0; padding: 4px 8px 12px; overflow: hidden auto; scrollbar-width: none; }
.uv-rail-mark { position: absolute; inset-inline: 8px; top: anchor(--uv-rail-now top); height: anchor-size(--uv-rail-now height); border-radius: 8px; background: var(--_3); transition: top .26s var(--_ease), height .26s var(--_ease); }
.uv-rail-mark::before { content: ""; position: absolute; inset-block: 9px; inset-inline-start: 0; width: 2px; border-radius: 2px; background: var(--_a); }
.uv-rail-group { margin-top: 16px; }
.uv-rail-group > .uv-rail-cell > .uv-rail-row { font-size: 12px; font-weight: 600; }
.uv-rail-group > .uv-rail-cell > .uv-rail-row:not([data-now], :hover) { color: var(--_dim); }
.uv-rail-fold { display: grid; grid-template-rows: 1fr; transition: grid-template-rows .24s var(--_ease); }
.uv-rail-fold[inert] { grid-template-rows: 0fr; }
.uv-rail-fold > ul { min-height: 0; overflow: hidden; transition: opacity .2s, visibility .24s; }
.uv-rail-fold[inert] > ul { opacity: 0; visibility: hidden; }
.uv-rail-foot { padding: 8px; border-top: 1px solid var(--_3); }
.uv-rail .uv-rail-user { height: 44px; padding-inline: 10px; gap: 10px; color: var(--_ink); font-size: 13px; font-weight: 600; line-height: 1.25; }
.uv-rail small { display: block; color: var(--_dim); font-size: 12px; font-weight: 400; }
.uv-rail-av { position: relative; display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: 50%; background: #3a3631; color: #efe7da; font-size: 11px; font-weight: 700; }
.uv-rail-av > .uv-rail-dot { position: absolute; inset-inline-end: -3px; bottom: -3px; box-shadow: 0 0 0 2.5px var(--_bg); }
/* the shape tells the status too, not just the colour */
.uv-rail-dot { flex: none; width: 10px; height: 10px; border-radius: 50%; background: #4fb286; }
.uv-rail-dot[data-s="away"] { background: radial-gradient(circle, var(--_bg) 42%, #e0a23a 46%); }
.uv-rail-dot[data-s="dnd"] { background: linear-gradient(var(--_bg) 0 0) center / 6px 2px no-repeat #e5534b; }

.uv-rail-menu { position: fixed; inset: auto; min-width: 220px; max-width: calc(100vw - 16px); max-height: calc(100dvh - 16px); margin: 6px 0; padding: 4px; overflow: auto; border: 1px solid color-mix(in srgb, var(--_ink) 14%, var(--_bg)); border-radius: 10px; background: var(--_2); color: var(--_ink); font-weight: 400; box-shadow: 0 16px 32px -14px #000a; position-anchor: --uv-rail-it; position-area: block-end span-inline-end; position-try-fallbacks: flip-block, flip-inline; }
.uv-rail-menu:popover-open { animation: uv-rail-in .15s var(--_ease); }
@keyframes uv-rail-in { from { opacity: 0; transform: translateY(-4px); } }
.uv-rail-menu > p { padding: 6px 8px 4px; color: var(--_dim); font-size: 12px; font-weight: 600; }
.uv-rail-opt { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 36px; padding: 4px 8px; border-radius: 7px; }
.uv-rail-opt:is(:hover, :focus) { background: color-mix(in srgb, var(--_ink) 12%, var(--_bg)); }
.uv-rail-opt > span:not([class]) { flex: 1; }
.uv-rail-opt > svg:last-child { width: 16px; color: var(--_a); }

/* the rail: a label turns into the tooltip of its own button */
[data-rail] .uv-rail-head { flex-direction: column; gap: 6px; }
[data-rail] .uv-rail-head > .uv-rail-cell { width: 48px; }
[data-rail] .uv-rail-ws { padding-inline: 10px; }
[data-rail] .uv-rail-group { margin-top: 4px; }
[data-rail] :is(.uv-rail-ws > svg, .uv-rail-end) { display: none; }
[data-rail] .uv-rail-ib svg { scale: -1 1; }
[data-rail] .uv-rail-ib svg:dir(rtl) { scale: 1 1; }
[data-rail] .uv-rail-row > .uv-rail-lbl { position: fixed; position-anchor: --uv-rail-it; position-area: inline-end; margin: 0 10px; padding: 5px 9px; border-radius: 6px; background: var(--_ink); color: var(--_bg); font-size: 12px; font-weight: 600; line-height: 1.4; opacity: 0; pointer-events: none; transition: opacity .12s; }
[data-rail] .uv-rail-row > .uv-rail-lbl small { color: inherit; }
[data-rail] .uv-rail-row:is(:hover, :focus-visible):not(:has(+ :popover-open)) > .uv-rail-lbl { opacity: 1; }
[data-rail] .uv-rail-n { position: absolute; top: 6px; inset-inline-start: 29px; width: 8px; min-width: 0; height: 8px; padding: 0; background: var(--_a); overflow: hidden; color: transparent; }
[data-rail] .uv-rail-menu { margin: 0 14px; position-area: inline-end span-block-end; }

.uv-rail-drawer { --_h: 44px; position: fixed; inset-block: 0; inset-inline: 0 auto; width: min(288px, 86vw); max-width: none; height: 100dvh; max-height: none; display: none; transform: translateX(-100%); transition: transform .26s var(--_ease), overlay .26s allow-discrete, display .26s allow-discrete; }
.uv-rail-drawer:dir(rtl) { transform: translateX(100%); }
.uv-rail-drawer[open] { display: flex; transform: none; }
@starting-style { .uv-rail-drawer[open] { transform: translateX(-100%); } .uv-rail-drawer[open]:dir(rtl) { transform: translateX(100%); } }
.uv-rail-drawer::backdrop { background: #14141373; }
.uv-rail-open { display: grid; place-items: center; width: 44px; height: 44px; margin: 0; padding: 0; border: 0; border-radius: 8px; background: none; color: inherit; cursor: pointer; }
.uv-rail-open:hover { background: color-mix(in srgb, currentColor 9%, transparent); }
.uv-rail-open:focus-visible { outline: 2px solid currentColor; }
.uv-rail-open svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
@media (min-width: 760px) { .uv-rail-open { display: none; } }
@media (max-width: 759px) { aside.uv-rail { display: none; } }
@supports not (anchor-scope: all) {
  .uv-rail-mark { display: none; }
  .uv-rail-row[data-now] { background: var(--_3); }
  .uv-rail .uv-rail-menu { inset: 0; margin: auto; height: fit-content; }
  [data-rail] .uv-rail-row > .uv-rail-lbl { clip-path: inset(50%); }
}
@media (prefers-reduced-motion: reduce) { .uv-rail, .uv-rail *, .uv-rail ::before { transition: none !important; animation: none !important; } }
`;

export type SidebarLink = { label: string; href: string; icon: ReactNode; count?: number };
export type SidebarGroup = { label: string; icon: ReactNode; items: SidebarLink[] };
export type Workspace = { id: string; name: string; color: string };
export type Status = "active" | "away" | "dnd";

const STATUSES: { value: Status; label: string; note?: string }[] = [
  { value: "active", label: "Active" },
  { value: "away", label: "Away" },
  { value: "dnd", label: "Do not disturb", note: "Mutes notifications" },
];
const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const Icon = ({ d, className }: { d: string; className?: string }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

type Option = { label: string; note?: string; icon: ReactNode; on: boolean; href?: string; pick: (e: MouseEvent) => void };

/** A button and its menu. The popover closes itself on Escape or a click outside, and gives the focus back. */
function Menu({ title, options, className = "", now, label, children }: { title: string; options: Option[]; className?: string; now?: boolean; label?: string; children: ReactNode }) {
  const id = useId();
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>(".uv-rail-opt")], i = all.indexOf(e.target as HTMLElement), n = all.length;
    if (e.key === "Tab") return e.currentTarget.hidePopover();
    const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    all[to].focus();
  };
  return (
    <div className="uv-rail-cell">
      <button type="button" className={`uv-rail-row ${className}`} popoverTarget={id} aria-haspopup="menu" aria-label={label} data-now={now || undefined}>{children}</button>
      <div
        id={id} popover="auto" role="menu" aria-label={title} className="uv-rail-menu" onKeyDown={onKeyDown}
        onToggle={(e) => { if (e.newState === "open") (e.currentTarget.querySelector<HTMLElement>("[data-on]") ?? e.currentTarget.querySelector<HTMLElement>(".uv-rail-opt"))?.focus(); }}
        onClick={(e) => (e.target as Element).closest(".uv-rail-opt") && e.currentTarget.hidePopover()}
      >
        <p aria-hidden="true">{title}</p>
        {options.map((o) => {
          const inner = <>{o.icon}<span>{o.label}{o.note ? <small>{o.note}</small> : null}</span>{o.on ? <Icon d="m5 12.5 4.5 4.5L19 7.5" /> : null}</>;
          const shared = { className: "uv-rail-opt", tabIndex: -1, onClick: o.pick, "data-on": o.on || undefined };
          return o.href
            ? <a key={o.href} {...shared} role="menuitem" href={o.href} aria-current={o.on ? "page" : undefined}>{inner}</a>
            : <button key={o.label} {...shared} type="button" role="menuitemradio" aria-checked={o.on}>{inner}</button>;
        })}
      </div>
    </div>
  );
}

export function AppSidebar({
  items, groups = [], current, onNavigate, workspaces, workspace, onWorkspaceChange, user, status, onStatusChange, statuses = STATUSES, onSearch, defaultCollapsed = false, onCollapse, open, onOpenChange,
}: {
  items: SidebarLink[];
  groups?: SidebarGroup[];
  /** the href of the page you're on */
  current: string;
  /** for a client-side router: call event.preventDefault() and go there yourself */
  onNavigate?: (href: string, event: MouseEvent) => void;
  workspaces: Workspace[];
  workspace: string;
  onWorkspaceChange: (id: string) => void;
  user: { name: string };
  status: Status;
  onStatusChange: (status: Status) => void;
  /** to rename or translate them */
  statuses?: { value: Status; label: string; note?: string }[];
  /** adds a search button, for example to open a command palette */
  onSearch?: () => void;
  defaultCollapsed?: boolean;
  /** save it, and pass it back as `defaultCollapsed` */
  onCollapse?: (collapsed: boolean) => void;
  /** the drawer, in a window under 760px */
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [folded, setFolded] = useState<string[]>([]);
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = drawer.current!;
    if (open && !el.open) { el.showModal(); el.querySelector<HTMLElement>("[data-now]")?.focus(); }
    else if (!open && el.open) el.close();
    if (!open) return;
    /* a wider window shows the sidebar itself, so the drawer must not stay over it */
    const wide = matchMedia("(min-width: 760px)"), shut = () => { if (wide.matches) onOpenChange(false); };
    wide.addEventListener("change", shut);
    return () => wide.removeEventListener("change", shut);
  }, [open, onOpenChange]);

  const space = workspaces.find((w) => w.id === workspace) ?? workspaces[0];
  const state = statuses.find((s) => s.value === status)!;
  const tile = (w: Workspace) => <span className="uv-rail-tile" aria-hidden="true" style={{ "--_c": w.color } as CSSProperties}>{initials(w.name)}</span>;
  const go = (href: string) => (e: MouseEvent) => { onNavigate?.(href, e); if (open) onOpenChange(false); };
  const link = (l: SidebarLink, hidden = false) => (
    <li key={l.href} className="uv-rail-cell">
      <a className="uv-rail-row" href={l.href} aria-current={l.href === current ? "page" : undefined} data-now={(l.href === current && !hidden) || undefined} onClick={go(l.href)}>
        <i aria-hidden="true">{l.icon}</i><span className="uv-rail-lbl">{l.label}</span>{l.count ? <span className="uv-rail-n">{l.count}</span> : null}
      </a>
    </li>
  );
  /* up and down move through whatever is unfolded */
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>(".uv-rail-row")].filter((el) => !el.closest("[inert]"));
    const i = all.indexOf(e.target as HTMLElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (i < 0 || to === undefined) return;
    e.preventDefault();
    all[to]?.focus();
  };

  /* the same content twice: beside the page, and in the drawer */
  const body = (rail: boolean, corner: ReactNode) => (
    <>
      <div className="uv-rail-head">
        <Menu className="uv-rail-ws" title="Workspaces" label={`${space.name}, switch workspace`} options={workspaces.map((w) => ({ label: w.name, icon: tile(w), on: w.id === space.id, pick: () => w.id !== space.id && onWorkspaceChange(w.id) }))}>
          {tile(space)}<span className="uv-rail-lbl">{space.name}</span><Icon d="m8 9 4-4 4 4M8 15l4 4 4-4" />
        </Menu>
        {corner}
      </div>
      {onSearch ? (
        <div className="uv-rail-find"><div className="uv-rail-cell"><button type="button" className="uv-rail-row" onClick={() => { if (open) onOpenChange(false); onSearch(); }}><Icon d="M17.5 11a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM16 16l4.5 4.5" /><span className="uv-rail-lbl">Search</span></button></div></div>
      ) : null}
      <nav aria-label="Main" onKeyDown={onKeyDown}>
        <span className="uv-rail-mark" aria-hidden="true" />
        <ul>{items.map((l) => link(l))}</ul>
        {groups.map((g) => {
          const shut = rail || folded.includes(g.label), now = shut && g.items.some((l) => l.href === current);
          return (
            <div key={g.label} className="uv-rail-group">
              {rail ? (
                <Menu title={g.label} now={now} options={g.items.map((l) => ({ label: l.label, href: l.href, icon: <i aria-hidden="true">{l.icon}</i>, on: l.href === current, pick: go(l.href) }))}>
                  <i aria-hidden="true">{g.icon}</i><span className="uv-rail-lbl">{g.label}</span>
                </Menu>
              ) : (
                <div className="uv-rail-cell">
                  <button type="button" className="uv-rail-row" aria-expanded={!shut} data-now={now || undefined} onClick={() => setFolded(shut ? folded.filter((f) => f !== g.label) : [...folded, g.label])}>
                    <span className="uv-rail-lbl">{g.label}</span><Icon className="uv-rail-end" d="m6 9 6 6 6-6" />
                  </button>
                </div>
              )}
              <div className="uv-rail-fold" inert={shut}><ul>{g.items.map((l) => link(l, shut))}</ul></div>
            </div>
          );
        })}
      </nav>
      <div className="uv-rail-foot">
        <Menu className="uv-rail-user" title="Status" options={statuses.map((s) => ({ label: s.label, note: s.note, icon: <span className="uv-rail-dot" data-s={s.value} />, on: s.value === status, pick: () => onStatusChange(s.value) }))}>
          <span className="uv-rail-av" aria-hidden="true">{initials(user.name)}<span className="uv-rail-dot" data-s={status} /></span>
          <span className="uv-rail-lbl">{user.name}<small>{state.label}</small></span>
        </Menu>
      </div>
    </>
  );

  return (
    <>
      <style href="uv-sidebar-nav" precedence="medium">{css}</style>
      <aside className="uv-rail" aria-label="Sidebar" data-rail={collapsed || undefined}>
        {body(collapsed, <button type="button" className="uv-rail-row uv-rail-ib" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => { setCollapsed(!collapsed); onCollapse?.(!collapsed); }}><Icon d="M3.5 4.5h17v15h-17zM9.5 4.5v15M15.5 10l-2 2 2 2" /></button>)}
      </aside>
      <dialog
        ref={drawer} className="uv-rail uv-rail-drawer" aria-label="Sidebar" onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onOpenChange(false); } }} onClose={() => open && onOpenChange(false)}
        onClick={(e) => { /* a click on the backdrop lands on the dialog itself */
          const r = e.currentTarget.getBoundingClientRect();
          if (e.target === e.currentTarget && (e.clientX < r.left || e.clientX > r.right)) onOpenChange(false);
        }}
      >
        {body(false, <button type="button" className="uv-rail-row uv-rail-ib" aria-label="Close sidebar" onClick={() => onOpenChange(false)}><Icon d="M6 6l12 12M18 6 6 18" /></button>)}
      </dialog>
    </>
  );
}

/** Opens the drawer. Put it in your page header: it only shows in a window under 760px. */
export function SidebarButton({ onClick, label = "Open sidebar" }: { onClick: () => void; label?: string }) {
  return <button type="button" className="uv-rail-open" aria-label={label} aria-haspopup="dialog" onClick={onClick}><Icon d="M4 7h16M4 12h16M4 17h16" /></button>;
}

/* invented names and numbers */
const page = (label: string, d: string, count?: number): SidebarLink => ({ label, count, href: `#${label.toLowerCase().replaceAll(" ", "-")}`, icon: <Icon d={d} /> });
const project = (label: string, color: string): SidebarLink => ({ ...page(label, ""), icon: <span style={{ width: 8, height: 8, borderRadius: 3, background: color }} /> });
const doc = "M14 3.5H6v17h12V7.5zM14 3.5v4h4M9 12.5h6M9 16h4";
const items = [page("Home", "M4 10.5 12 4l8 6.5V20h-5v-6h-6v6H4z"), page("Inbox", "M3.5 13h5l1.5 2.5h4l1.5-2.5h5M6 5h12l2.5 8v6h-17v-6z", 4), page("My issues", "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z", 12), page("Roadmap", "M4 6h9M4 12h14M4 18h7M15 4v4M20 10v4M13 16v4")];
const groups: SidebarGroup[] = [
  { label: "Projects", icon: <Icon d="M3.5 6.5h6l2 2h9v10h-17z" />, items: [project("Atlas onboarding", "#4fb286"), project("Billing v2", "#f0b44c"), project("Mobile 3.0", "#6ea8fe")] },
  { label: "Favorites", icon: <Icon d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" />, items: [page("Q3 planning", doc), page("Launch checklist", "m5 12.5 4.5 4.5L19 7.5")] },
];
const spaces = [{ id: "helm", name: "Helm Labs", color: "#f0b44c" }, { id: "tide", name: "Tidewater Studio", color: "#7cc4a4" }];

export default function SidebarNavExample() {
  const [current, setCurrent] = useState("#my-issues");
  const [space, setSpace] = useState("helm");
  const [status, setStatus] = useState<Status>("active");
  const [open, setOpen] = useState(false);
  const title = [...items, ...groups.flatMap((g) => g.items)].find((l) => l.href === current)!.label;
  return (
    <div style={{ display: "flex", height: 600, background: "#f6f5f1", color: "#1b1a17", font: '13.5px/1.4 "Helvetica Neue", system-ui, sans-serif' }}>
      <AppSidebar
        items={items} groups={groups} current={current} onNavigate={(href, e) => { e.preventDefault(); setCurrent(href); }}
        workspaces={spaces} workspace={space} onWorkspaceChange={setSpace}
        user={{ name: "Ilse Varga" }} status={status} onStatusChange={setStatus} open={open} onOpenChange={setOpen}
      />
      <main style={{ flex: 1, minWidth: 0, padding: 28 }}>
        <SidebarButton onClick={() => setOpen(true)} />
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 650 }}>{title}</h1>
        <p style={{ margin: "4px 0 0", color: "#67645c" }}>{spaces.find((s) => s.id === space)!.name}</p>
      </main>
    </div>
  );
}
