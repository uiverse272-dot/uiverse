"use client";

/**
 * Mega menu navbar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <MegaNav brand="Portage" items={[{ label: "Product", columns: [{ links }] }, { label: "Pricing", href: "/pricing" }]} actions={actions} />
 *
 * There is one dropdown: it changes its width, height and place as you move between menus. Hover
 * opens it, a click pins it, arrow keys move through it. Where the bar is under 768px wide the same
 * links go in a drawer. The bar sticks to the top of the element it is in.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const css = `
.uv-mega { --_a: var(--uv-accent, #11151a); --_on: var(--uv-on, #fff); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #11151a); --_r: var(--uv-radius, 14px); --_wash: color-mix(in srgb, var(--_ink) 5%, var(--_bg)); --_soft: color-mix(in srgb, var(--_ink) 74%, var(--_bg)); --_line: color-mix(in srgb, var(--_ink) 12%, var(--_bg)); --_ease: cubic-bezier(.22, .8, .24, 1); --_dir: 1; position: sticky; top: 0; z-index: 40; container-type: inline-size; border-bottom: 1px solid var(--_line); background: var(--_bg); color: var(--_ink); font: 15px/24px "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-mega:dir(rtl) { --_dir: -1; }
.uv-mega, .uv-mega :where(*) { box-sizing: border-box; }
.uv-mega :where(*) { margin: 0; padding: 0; }
.uv-mega :where(a) { color: inherit; text-decoration: none; }
.uv-mega :where(button) { border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-mega :where(ul) { list-style: none; }
.uv-mega :where(svg) { display: block; flex: none; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.uv-mega :focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; border-radius: 6px; }
.uv-mega-bar { display: flex; align-items: center; gap: 24px; max-width: 1280px; height: 64px; margin: 0 auto; padding: 0 40px; }
.uv-mega-brand { display: inline-flex; align-items: center; gap: 10px; min-height: 40px; font-size: 18px; font-weight: 700; letter-spacing: -.02em; }
.uv-mega nav { flex: 1; min-width: 0; }
.uv-mega nav > ul { display: flex; justify-content: center; gap: 2px; }
.uv-mega-top { display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 12px; border-radius: 8px; color: var(--_soft); font-weight: 500; white-space: nowrap; transition: color .15s, background-color .15s; }
.uv-mega-top:is(:hover, [aria-expanded="true"], [aria-current]) { color: var(--_ink); }
.uv-mega .uv-mega-top[aria-expanded="true"] { background: var(--_wash); }
.uv-mega-top svg { width: 14px; height: 14px; margin-inline-end: -4px; stroke-width: 1.75; transition: rotate .22s var(--_ease); }
.uv-mega-top[aria-expanded="true"] svg { rotate: 180deg; }
.uv-mega-act { display: flex; align-items: center; gap: 8px; }
.uv-mega-btn { display: inline-flex; align-items: center; justify-content: center; height: 36px; padding: 0 16px; border-radius: 8px; font-size: 14px; font-weight: 600; white-space: nowrap; transition: background-color .15s; }
.uv-mega-btn:hover { background: var(--_wash); }
.uv-mega .uv-mega-btn[data-primary] { background: var(--_a); color: var(--_on); }
.uv-mega .uv-mega-btn[data-primary]:hover { background: color-mix(in srgb, var(--_a) 88%, var(--_on)); }
.uv-mega .uv-mega-burger { display: none; place-items: center; width: 44px; height: 44px; margin-inline-end: -10px; border-radius: 8px; }

/* the one dropdown; the script sets its width, height, x and notch */
.uv-mega-box { position: absolute; top: 60px; left: 0; width: var(--w, 0); height: var(--h, 0); translate: var(--x, 0) 0; opacity: 0; visibility: hidden; transition: opacity .16s, visibility 0s .16s; }
.uv-mega-box::before { content: ""; position: absolute; inset: -14px 0 auto; height: 14px; }
.uv-mega-box[data-open] { opacity: 1; visibility: visible; transition: opacity .16s; }
.uv-mega-box[data-open][data-morph] { transition: width .32s var(--_ease), height .32s var(--_ease), translate .32s var(--_ease), opacity .16s; }
.uv-mega-card { position: absolute; inset: 0; border-radius: var(--_r); background: var(--_bg); box-shadow: 0 0 0 1px #11151a14, 0 14px 32px -12px #11151a38, 0 4px 8px -4px #11151a0f; transform-origin: var(--nx, 50%) 0; transition: transform .2s var(--_ease); }
.uv-mega-box:not([data-open]) .uv-mega-card { transform: translateY(-6px) scale(.98); }
.uv-mega-card::before { content: ""; position: absolute; top: -6px; left: var(--nx, 50%); width: 12px; height: 12px; margin-left: -6px; border-radius: 2px 0 0; background: inherit; box-shadow: -1px -1px 0 #11151a14; rotate: 45deg; }
.uv-mega-box[data-morph] .uv-mega-card::before { transition: left .32s var(--_ease); }
.uv-mega-clip { position: absolute; inset: 0; overflow: hidden; border-radius: var(--_r); }
.uv-mega-panel { position: absolute; top: 0; left: 0; width: var(--_w); max-width: calc(100vw - 32px); opacity: 0; visibility: hidden; translate: calc(28px * var(--_side) * var(--_dir)); }
.uv-mega-panel[data-here] { opacity: 1; visibility: inherit; translate: none; }
.uv-mega-box[data-morph] .uv-mega-panel { transition: opacity .18s, translate .28s var(--_ease), visibility 0s .28s; }
.uv-mega-box[data-morph] .uv-mega-panel[data-here] { transition: opacity .22s .06s, translate .28s var(--_ease); }
.uv-mega-cols { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; padding: 12px; }
.uv-mega-cols ul { display: grid; align-content: start; gap: 4px; }
.uv-mega-title { padding: 8px 12px 4px; color: var(--_soft); font-size: 12px; line-height: 16px; font-weight: 600; }
.uv-mega-link { display: flex; gap: 12px; padding: 10px 12px; border-radius: 10px; transition: background-color .15s; }
.uv-mega-link:is(:hover, :focus-visible, [aria-current]) { background: var(--_wash); }
.uv-mega .uv-mega-link:focus-visible { outline-offset: -2px; border-radius: 10px; }
.uv-mega-link i { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border: 1px solid var(--_line); border-radius: 9px; background: var(--_bg); }
.uv-mega-link b, .uv-mega-link small { display: block; }
.uv-mega-link b { font-weight: 600; line-height: 20px; }
.uv-mega-link small { margin-top: 2px; color: var(--_soft); font-size: 13px; line-height: 18px; }
[data-compact] > .uv-mega-cols .uv-mega-link { padding-block: 8px; font-size: 14px; }
[data-compact] > .uv-mega-cols .uv-mega-link i { width: 20px; height: 20px; border: 0; background: none; color: var(--_soft); }

.uv-mega-drawer { position: fixed; inset: 0; width: 100%; height: 100dvh; max-width: none; max-height: none; border: 0; background: var(--_bg); color: inherit; opacity: 0; transform: translateY(-8px); transition: opacity .2s, transform .26s var(--_ease), overlay .26s allow-discrete, display .26s allow-discrete; interpolate-size: allow-keywords; }
.uv-mega-drawer[open] { display: flex; flex-direction: column; opacity: 1; transform: none; }
@starting-style { .uv-mega-drawer[open] { opacity: 0; transform: translateY(-8px); } }
.uv-mega-drawer header { display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 16px; border-bottom: 1px solid var(--_line); }
.uv-mega .uv-mega-drawer .uv-mega-burger { display: grid; }
.uv-mega-list { flex: 1; min-height: 0; padding: 8px 16px 16px; overflow-y: auto; overscroll-behavior: contain; }
.uv-mega-list > * { border-bottom: 1px solid var(--_line); }
.uv-mega-list summary, .uv-mega-list > a { display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 4px; font-size: 17px; font-weight: 600; list-style: none; cursor: pointer; }
.uv-mega .uv-mega-list :focus-visible { outline-offset: -2px; }
.uv-mega-list summary::-webkit-details-marker { display: none; }
.uv-mega-list summary svg { width: 18px; height: 18px; transition: rotate .26s var(--_ease); }
.uv-mega-list [open] > summary svg { rotate: 180deg; }
.uv-mega-list details::details-content { height: 0; overflow: clip; transition: height .3s var(--_ease), content-visibility .3s allow-discrete; }
.uv-mega-list details[open]::details-content { height: auto; }
.uv-mega-list ul:last-child { padding-bottom: 12px; }
.uv-mega-list .uv-mega-link { padding: 8px 4px; }
.uv-mega-list .uv-mega-title { padding: 8px 4px 4px; }
.uv-mega-drawer footer { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); border-top: 1px solid var(--_line); }
.uv-mega-drawer footer a { height: 44px; font-size: 15px; box-shadow: inset 0 0 0 1px var(--_line); }

@container (max-width: 960px) { .uv-mega-bar { gap: 12px; padding: 0 24px; } .uv-mega-top { padding: 0 9px; } .uv-mega-act .uv-mega-btn:not([data-primary]) { display: none; } }
@container (max-width: 767px) { .uv-mega-bar { justify-content: space-between; height: 56px; padding: 0 16px; } .uv-mega nav, .uv-mega-act { display: none; } .uv-mega .uv-mega-burger { display: grid; } }
@media (prefers-reduced-motion: reduce) { .uv-mega *, .uv-mega ::before, .uv-mega ::details-content { transition: none !important; } }
`;

export type MegaLink = { label: string; href: string; note?: string; icon?: ReactNode };
export type MegaMenu = {
  label: string;
  columns: { title?: string; links: MegaLink[] }[];
  /** panel width in px; 300 a column if you leave it out */
  width?: number;
  /** smaller rows, for longer lists */
  compact?: boolean;
  /** something of your own beside the columns, on wide screens only */
  aside?: ReactNode;
};
export type MegaItem = MegaMenu | { label: string; href: string };

const Chevron = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>;

export function MegaNav({
  brand, home = "/", items, actions = [], current, label = "Main",
}: {
  brand: ReactNode;
  home?: string;
  items: MegaItem[];
  /** the buttons at the end; only the primary one stays when space runs out */
  actions?: { label: string; href: string; primary?: boolean }[];
  /** the href of the page you're on */
  current?: string;
  label?: string;
}) {
  const id = useId();
  /* `at` outlives `open`, so the panel is still there while it fades. `morph` is off for a first
     opening, which appears in place instead of travelling from the last one. */
  const [{ at, open, morph }, setMenu] = useState({ at: -1, open: false, morph: false });
  const nav = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const pinned = useRef(false);
  const enter = useRef(false); /* move focus into the panel once it is there */

  const tops = () => [...nav.current!.querySelectorAll<HTMLElement>(".uv-mega-top")];
  const inPanel = (i: number) => [...box.current!.querySelectorAll<HTMLElement>(`[data-i="${i}"] :is(a[href], button:enabled)`)];

  function show(i: number, how: { pin?: boolean; enter?: boolean } = {}) {
    clearTimeout(timer.current);
    pinned.current = !!how.pin || (open && pinned.current);
    if (open && i === at) { if (how.enter) inPanel(i)[0]?.focus({ preventScroll: true }); return; }
    enter.current = !!how.enter;
    setMenu({ at: i, open: true, morph: open });
  }
  function close() {
    clearTimeout(timer.current);
    if (!open) return;
    /* the panel is about to be out of reach, so focus must not stay in it */
    if (box.current!.contains(document.activeElement)) tops()[at].focus({ preventScroll: true });
    pinned.current = false;
    setMenu({ at, open: false, morph });
  }

  useLayoutEffect(() => {
    if (at < 0) return;
    const el = box.current!, root = el.closest<HTMLElement>(".uv-mega")!, panel = el.querySelector<HTMLElement>(`[data-i="${at}"]`)!;
    const place = () => {
      const w = panel.offsetWidth, r = root.getBoundingClientRect(), t = tops()[at].getBoundingClientRect();
      const middle = t.left + t.width / 2 - r.left;
      const x = Math.round(Math.max(16 - r.left, Math.min(middle - w / 2, document.documentElement.clientWidth - 16 - w - r.left)));
      const vars = { "--w": w, "--h": panel.offsetHeight, "--x": x, "--nx": Math.round(Math.max(20, Math.min(w - 20, middle - x))) };
      for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, `${v}px`);
    };
    place();
    if (enter.current) inPanel(at)[0]?.focus({ preventScroll: true });
    enter.current = false;
    const size = new ResizeObserver(place);
    size.observe(root);
    size.observe(panel);
    return () => size.disconnect();
  }, [at]);

  useEffect(() => {
    if (!open) return;
    const shut = () => setMenu((m) => ({ ...m, open: false }));
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (nav.current!.contains(document.activeElement)) tops()[at].focus({ preventScroll: true });
      shut();
    };
    const press = (e: PointerEvent) => { if (!nav.current!.contains(e.target as Node)) shut(); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", press);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", press); };
  }, [open, at]);

  useEffect(() => {
    /* a wider window brings the bar back, and an unseen modal drawer would block the page */
    const size = new ResizeObserver(() => { if (drawer.current!.open && !burger.current!.offsetParent) drawer.current!.close(); });
    size.observe(nav.current!.closest(".uv-mega")!);
    return () => { size.disconnect(); clearTimeout(timer.current); };
  }, []);

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    const el = e.target as HTMLElement, all = tops(), n = all.length, i = all.indexOf(el), last = e.key === "End";
    const side = { ArrowLeft: -1, ArrowRight: 1 }[e.key], step = side && side * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1);
    const isMenu = (j: number) => "columns" in items[j];
    if (i >= 0) {
      if (step || e.key === "Home" || last) {
        const to = step ? (i + step + n) % n : last ? n - 1 : 0;
        e.preventDefault();
        all[to].focus();
        if (open) { if (isMenu(to)) show(to, { pin: true }); else close(); }
      } else if (isMenu(i) && (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && open && at === i))) {
        e.preventDefault();
        show(i, { pin: true, enter: true });
      } else if (e.key === "ArrowUp" && open) { e.preventDefault(); close(); }
      return;
    }
    const list = inPanel(at), k = list.indexOf(el);
    if (k < 0) return;
    let to: HTMLElement | undefined;
    if (step) {
      e.preventDefault();
      let j = at;
      do j = (j + step + n) % n; while (!isMenu(j));
      show(j, { pin: true, enter: true });
    } else if (e.key === "ArrowDown") to = list[k + 1] ?? el;
    else if (e.key === "ArrowUp") to = list[k - 1] ?? all[at];
    else if (e.key === "Home" || last) to = list.at(last ? -1 : 0);
    /* the panels come after the whole bar in the page, but Tab should treat each as part of its button */
    else if (e.key === "Tab" && e.shiftKey && !k) to = all[at];
    else if (e.key === "Tab" && !e.shiftKey && k === list.length - 1) to = all[at + 1];
    if (to) { e.preventDefault(); to.focus(); }
  }

  const page = (href: string) => (href === current ? "page" : undefined);
  const columns = (m: MegaMenu) => m.columns.map((c, i) => (
    <div key={c.title ?? i}>
      {c.title ? <p className="uv-mega-title">{c.title}</p> : null}
      <ul>
        {c.links.map((l) => (
          <li key={l.label}><a className="uv-mega-link" href={l.href} aria-current={page(l.href)}>{l.icon ? <i>{l.icon}</i> : null}<span><b>{l.label}</b>{l.note ? <small>{l.note}</small> : null}</span></a></li>
        ))}
      </ul>
    </div>
  ));
  const buttons = actions.map((a) => <a key={a.label} className="uv-mega-btn" data-primary={a.primary || undefined} href={a.href}>{a.label}</a>);

  return (
    <header className="uv-mega">
      <style href="uv-mega-nav" precedence="medium">{css}</style>
      <div className="uv-mega-bar">
        <a className="uv-mega-brand" href={home}>{brand}</a>
        <nav
          ref={nav} aria-label={label} onKeyDown={onKeyDown}
          onPointerEnter={() => clearTimeout(timer.current)}
          onPointerLeave={(e) => { clearTimeout(timer.current); if (e.pointerType === "mouse" && open && !pinned.current) timer.current = window.setTimeout(close, 220); }}
          onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
        >
          <ul>
            {items.map((m, i) => (
              <li
                key={m.label}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  clearTimeout(timer.current);
                  if (!("columns" in m)) close();
                  else if (open) show(i);
                  else timer.current = window.setTimeout(show, 70, i);
                }}
                onPointerLeave={() => open || clearTimeout(timer.current)}
              >
                {"href" in m ? <a className="uv-mega-top" href={m.href} aria-current={page(m.href)}>{m.label}</a> : (
                  <button
                    type="button" className="uv-mega-top" aria-expanded={open && at === i} aria-controls={`${id}-${i}`}
                    /* a click on a menu that hover has just opened pins it instead of closing it */
                    onClick={(e) => (open && at === i && (pinned.current || !e.detail) ? close() : show(i, { pin: true }))}
                  >
                    {m.label}<Chevron />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div ref={box} className="uv-mega-box" data-open={open || undefined} data-morph={morph || undefined} inert={!open} onClick={(e) => (e.target as Element).closest("a") && close()}>
            <div className="uv-mega-card" />
            <div className="uv-mega-clip">
              {items.map((m, i) => "columns" in m ? (
                <div
                  key={m.label} id={`${id}-${i}`} className="uv-mega-panel" role="group" aria-label={m.label} data-i={i} data-here={i === at || undefined} data-compact={m.compact || undefined}
                  inert={i !== at} style={{ "--_w": `${m.width ?? m.columns.length * 300}px`, "--_side": Math.sign(i - at) } as CSSProperties}
                >
                  <div className="uv-mega-cols">{columns(m)}{m.aside}</div>
                </div>
              ) : null)}
            </div>
          </div>
        </nav>
        <div className="uv-mega-act">{buttons}</div>
        <button ref={burger} type="button" className="uv-mega-burger" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current!.showModal()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18" /></svg></button>
      </div>
      <dialog ref={drawer} className="uv-mega-drawer" aria-label="Menu" onClick={(e) => (e.target as Element).closest("a") && e.currentTarget.close()}>
        <header>
          <a className="uv-mega-brand" href={home}>{brand}</a>
          <button type="button" className="uv-mega-burger" aria-label="Close menu" onClick={() => drawer.current!.close()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 5.5l13 13M18.5 5.5l-13 13" /></svg></button>
        </header>
        <div className="uv-mega-list">
          {items.map((m) => "href" in m ? <a key={m.label} href={m.href} aria-current={page(m.href)}>{m.label}</a> : (
            <details key={m.label}><summary>{m.label}<Chevron /></summary>{columns(m)}</details>
          ))}
        </div>
        {buttons.length ? <footer>{buttons}</footer> : null}
      </dialog>
    </header>
  );
}

/* an invented shipping API */
const link = (label: string, note: string, d: string): MegaLink => ({ label, note, href: `#${label.toLowerCase().replaceAll(" ", "-")}`, icon: <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg> });
const items: MegaItem[] = [
  {
    label: "Product", width: 728,
    columns: [
      { links: [link("Rates", "Compare every carrier in one call", "M12.6 3.5h7.9v7.9l-9 9-7.9-7.9zM16 8h.01"), link("Tracking", "One event format for all of them", "M12 20.5s6-5.4 6-10.25a6 6 0 1 0-12 0C6 15.1 12 20.5 12 20.5zM12 10.5h.01")] },
      { links: [link("Labels", "PDF, ZPL or PNG, ready to print", "M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 14h10v6.5H7z"), link("Returns", "Prepaid labels and QR drop-offs", "M9 13.5 4.5 9 9 4.5M4.5 9h10a5 5 0 0 1 0 10H11")] },
    ],
    aside: (
      <a href="#carbon" style={{ display: "block", padding: 12, borderRadius: 10, background: "#f4f5f6", fontSize: 13, lineHeight: "18px" }}>
        <svg viewBox="0 8 208 84" aria-hidden="true" style={{ width: "100%", height: "auto", marginBottom: 12, borderRadius: 6, background: "#fff" }}><path d="M24 80c26-4 30-40 62-42s38 30 64 24 30-34 38-40" strokeDasharray="3 4" /><circle cx="24" cy="80" r="4" fill="#fff" /><circle cx="188" cy="22" r="5" fill="#ffcf1f" /></svg>
        <b style={{ display: "block", marginBottom: 6, fontSize: 15, fontWeight: 600 }}>Carbon on every rate</b>
        Each quote carries its CO₂e estimate, so checkout can offer the lighter route.
      </a>
    ),
  },
  {
    label: "Solutions", width: 600, compact: true,
    columns: [
      { title: "By business", links: [link("Marketplaces", "Many sellers on one account", "M4.5 10.5v9h15v-9M3.5 5h17l-1 5.5h-15zM10 19.5v-5h4v5"), link("Direct to consumer", "Branded tracking and easy returns", "M12 3.5 19.5 7.75v8.5L12 20.5l-7.5-4.25v-8.5zM4.5 7.75 12 12l7.5-4.25M12 12v8.5")] },
      { title: "By team", links: [link("Engineering", "One integration instead of many", "m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"), link("Finance", "Invoice audits and refunds", "M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9.5 8.5h5M9.5 12.5h5")] },
    ],
  },
  {
    label: "Resources", width: 376, compact: true,
    columns: [{ links: [link("Guides", "Playbooks for peak season", "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM15.5 8.5l-2 5-5 2 2-5z"), link("API reference", "Every endpoint, with examples", "M5 5.5a2 2 0 0 1 2-2h11.5v13H7a2 2 0 0 0-2 2zM5 18.5a2 2 0 0 0 2 2h11.5v-4"), link("Events", "Office hours on Thursdays", "M4.5 6h15v14h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4")] }],
  },
  { label: "Pricing", href: "#pricing" },
];

export default function MegaNavExample() {
  return (
    <div style={{ minHeight: 480, background: "#f4f5f6" }}>
      <MegaNav
        home="#home" items={items} actions={[{ label: "Sign in", href: "#sign-in" }, { label: "Start building", href: "#start", primary: true }]}
        brand={<><svg viewBox="0 0 26 26" aria-hidden="true" style={{ width: 26, height: 26, strokeWidth: 2.25 }}><rect width="26" height="26" rx="7" fill="#ffcf1f" stroke="none" /><path d="M9 19.5V7h5.25a3.75 3.75 0 0 1 0 7.5H9M18 19.5h.01" /></svg>Portage</>}
      />
    </div>
  );
}
