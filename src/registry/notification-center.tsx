"use client";

/**
 * Notification center. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <NotificationCenter notices={notices} onRead={(ids, read) => api.read(ids, read)} onReply={(id, text) => api.reply(id, text)} onSnooze={(id, option) => api.snooze(id, option?.value)} snoozeOptions={…} />
 *
 * You own `notices`: update them inside each callback, before its promise resolves. Until then the
 * change is already on screen; if the promise rejects it is taken back and the error's message is shown.
 * Put new ones first: the bell bumps and they slide in. The panel is a native popover, so it is never cut off.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

const css = `
.uv-nctr, .uv-nctr * { box-sizing: border-box; }
.uv-nctr { --_a: var(--uv-accent, #57c4f5); --_on: var(--uv-on, #04141d); --_bg: var(--uv-surface, #151a1f); --_ink: var(--uv-ink, #e9edf1); --_r: var(--uv-radius, 12px); --_soft: #a3adb8; --_dim: #8f9aa6; --_up: #1c2228; --_line: #ffffff14; --_edge: #ffffff21; --_ok: #5fd39a; --_bad: #ff8a7a; display: inline-block; color: var(--_ink); font-size: 13.5px; line-height: 1.45; font-variant-numeric: tabular-nums; }
.uv-nctr button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-nctr :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-nctr :is(p, h2, h3) { margin: 0; font-size: inherit; }
.uv-nctr svg { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.uv-nctr-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.uv-nctr .uv-nctr-bell { position: relative; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 10px; color: var(--_soft); }
.uv-nctr-bell:hover, .uv-nctr-bell[aria-expanded="true"] { background: var(--_up); color: var(--_ink); }
.uv-nctr .uv-nctr-bell svg { width: 21px; height: 21px; }
.uv-nctr-bell i { position: absolute; top: 5px; inset-inline-start: 23px; min-width: 17px; padding: 0 4px; border-radius: 9px; background: var(--_a); color: var(--_on); font: 700 11px/17px system-ui, sans-serif; text-align: center; }
.uv-nctr-bell i[data-new] { animation: uv-nctr-bump .35s; }
.uv-nctr-panel { position: fixed; inset: auto; width: min(404px, calc(100vw - 16px)); height: 600px; margin: 0; padding: 0; border: 1px solid var(--_edge); border-radius: var(--_r); background: var(--_bg); color: var(--_ink); box-shadow: 0 18px 40px -16px #000000b3; }
.uv-nctr-panel:popover-open { display: flex; flex-direction: column; animation: uv-nctr-in .2s; }
.uv-nctr-top { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; padding-inline: 16px 12px; }
.uv-nctr .uv-nctr-top h2 { font-size: 15px; font-weight: 650; }
.uv-nctr .uv-nctr-top button { display: flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 8px; border-radius: 6px; color: var(--_a); font-size: 12.5px; font-weight: 600; }
.uv-nctr-top button:hover:not(:disabled) { background: var(--_up); }
.uv-nctr .uv-nctr-top button:disabled { color: var(--_dim); cursor: default; }
.uv-nctr-tabs { display: flex; gap: 20px; margin-top: 6px; padding: 0 16px; border-bottom: 1px solid var(--_line); }
.uv-nctr .uv-nctr-tabs button { display: flex; align-items: center; gap: 5px; height: 40px; border-bottom: 2px solid transparent; color: var(--_soft); font-weight: 550; }
.uv-nctr .uv-nctr-tabs button:is(:hover, [aria-selected="true"]) { color: var(--_ink); }
.uv-nctr .uv-nctr-tabs button[aria-selected="true"] { border-color: var(--_ink); }
.uv-nctr-tabs button:focus-visible, .uv-nctr-item:focus-visible { outline-offset: -2px; }
.uv-nctr-tabs small { font-size: 12px; }
.uv-nctr-list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; color-scheme: dark; }
.uv-nctr-list h3 { position: sticky; top: 0; z-index: 2; padding: 12px 16px 6px; background: var(--_bg); color: var(--_dim); font-size: 12px; font-weight: 600; }
.uv-nctr-row + .uv-nctr-row { border-top: 1px solid var(--_line); }
.uv-nctr-row[data-new] { display: grid; animation: uv-nctr-slide .3s; }
.uv-nctr-row[data-new] > * { min-height: 0; overflow: hidden; }
.uv-nctr-item { position: relative; display: flex; gap: 12px; padding: 12px 16px 14px; padding-inline-start: 28px; transition: background .12s; }
.uv-nctr-item:is(:hover, :focus-within) { background: #ffffff08; }
.uv-nctr-item::before { content: ""; position: absolute; inset-inline-start: 12px; top: 25px; width: 7px; height: 7px; border-radius: 50%; background: var(--_a); opacity: 0; transform: scale(.4); transition: opacity .22s, transform .22s; }
.uv-nctr-item[data-unread]::before { opacity: 1; transform: none; }
.uv-nctr-pic { position: relative; flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: #2b3a45; color: #d7e6ef; font-size: 11px; font-weight: 650; }
.uv-nctr-pic[data-tone] { border-radius: 8px; background: var(--_up); color: var(--_soft); }
.uv-nctr-pic[data-tone="bad"] { background: #ff8a7a1f; color: var(--_bad); }
.uv-nctr-pic[data-tone="good"] { background: #5fd39a1f; color: var(--_ok); }
.uv-nctr-pic > span { position: absolute; inset-inline-end: -6px; bottom: -6px; display: grid; place-items: center; width: 18px; height: 18px; border: 2px solid var(--_bg); border-radius: 50%; background: var(--_up); color: var(--_soft); }
.uv-nctr .uv-nctr-pic > span svg { width: 10px; height: 10px; stroke-width: 2.2; }
.uv-nctr-body { flex: 1; min-width: 0; display: grid; gap: 8px; justify-items: start; overflow-wrap: anywhere; }
.uv-nctr-body > * { max-width: 100%; }
.uv-nctr-line { color: var(--_soft); }
.uv-nctr-line b, .uv-nctr-said b { color: var(--_ink); font-weight: 600; }
.uv-nctr-line small { display: block; margin-top: 2px; color: var(--_dim); font-size: 12px; }
.uv-nctr-quote, .uv-nctr .uv-nctr-card { width: 100%; padding: 8px 12px; border: 1px solid var(--_line); border-radius: 8px; background: #ffffff06; }
.uv-nctr-quote b { color: var(--_a); font-weight: 600; }
.uv-nctr-said { display: flex; gap: 8px; color: var(--_soft); font-size: 12.5px; }
.uv-nctr .uv-nctr-card { display: flex; align-items: center; gap: 12px; text-align: start; }
.uv-nctr button.uv-nctr-card:hover { border-color: var(--_edge); }
.uv-nctr-card > span { flex: 1; min-width: 0; font-weight: 600; }
.uv-nctr-card small { display: block; color: var(--_dim); font-size: 12px; font-weight: 400; }
.uv-nctr-log { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2px 12px; width: 100%; padding: 10px 12px; border: 1px solid var(--_line); border-radius: 8px; background: #0b0e11; color: #b5c0ca; font: 11.5px/1.55 ui-monospace, Menlo, Consolas, monospace; }
.uv-nctr-log span { color: #7f8b97; }
.uv-nctr-log [data-bad] { color: var(--_bad); }
.uv-nctr-acts { display: flex; flex-wrap: wrap; gap: 8px; }
.uv-nctr .uv-nctr-acts button { display: flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 12px; border: 1px solid var(--_edge); border-radius: 7px; background: var(--_up); font-size: 12.5px; font-weight: 600; }
.uv-nctr-acts button:hover { border-color: #ffffff55; }
.uv-nctr .uv-nctr-acts button[data-primary] { border-color: var(--_a); background: var(--_a); color: var(--_on); }
.uv-nctr-done { display: flex; align-items: center; gap: 6px; color: var(--_soft); font-size: 12.5px; }
.uv-nctr-done > svg { color: var(--_bad); }
.uv-nctr-done[data-good] > svg { color: var(--_ok); }
.uv-nctr .uv-nctr-done button { min-height: 24px; color: var(--_ink); text-decoration: underline; text-underline-offset: 3px; }
.uv-nctr-wait { width: 100%; height: 2px; overflow: hidden; border-radius: 1px; background: var(--_edge); }
.uv-nctr-wait::before { content: ""; display: block; width: 40%; height: 100%; background: var(--_a); animation: uv-nctr-wait 1.1s ease-in-out infinite alternate; }
.uv-nctr-bad { color: var(--_bad); font-size: 12.5px; }
.uv-nctr-reply { display: flex; align-items: center; width: 100%; height: 36px; border: 1px solid #ffffff5c; border-radius: 8px; background: #11161a; }
.uv-nctr-reply:focus-within { border-color: var(--_a); }
.uv-nctr-reply input { flex: 1; min-width: 0; height: 100%; margin: 0; padding: 0 12px; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.uv-nctr-reply input::placeholder { color: var(--_dim); opacity: 1; }
.uv-nctr .uv-nctr-reply button { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 6px; color: var(--_a); }
.uv-nctr .uv-nctr-reply button:disabled { color: #56616c; cursor: default; }
.uv-nctr-reply svg:dir(rtl) { transform: scaleX(-1); }
.uv-nctr-tools { position: absolute; top: 8px; inset-inline-end: 12px; display: flex; gap: 2px; padding: 2px; border: 1px solid var(--_edge); border-radius: 8px; background: var(--_up); opacity: 0; transition: opacity .12s; }
.uv-nctr-item:is(:hover, :focus-within) .uv-nctr-tools, .uv-nctr-tools[data-on] { opacity: 1; }
.uv-nctr .uv-nctr-tools button { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 6px; color: var(--_soft); }
.uv-nctr .uv-nctr-tools button:hover { background: #ffffff14; color: var(--_ink); }
@media (hover: none) { .uv-nctr-tools { opacity: 1; } .uv-nctr-line { padding-inline-end: 64px; } }
.uv-nctr-menu { position: fixed; inset: auto; width: 200px; margin: 0; padding: 4px; border: 1px solid var(--_edge); border-radius: 10px; background: var(--_up); color: var(--_ink); box-shadow: 0 14px 28px -12px #000c; }
.uv-nctr-menu p { padding: 6px 8px 4px; color: var(--_soft); font-size: 12px; font-weight: 600; }
.uv-nctr .uv-nctr-menu button { display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 34px; padding: 0 8px; border-radius: 6px; text-align: start; }
.uv-nctr .uv-nctr-menu button:is(:hover, :focus) { outline: 0; background: #ffffff1c; }
.uv-nctr-menu small { color: var(--_soft); font-size: 12px; }
.uv-nctr .uv-nctr-end { padding: 16px; color: var(--_dim); font-size: 12px; text-align: center; }
.uv-nctr-empty { display: grid; justify-items: center; align-content: center; gap: 4px; height: 100%; padding: 24px 32px 40px; color: var(--_soft); text-align: center; }
.uv-nctr .uv-nctr-empty svg { width: 168px; height: 104px; margin-bottom: 12px; color: #5f6b77; stroke-width: 1.5; }
.uv-nctr-empty b { color: var(--_ink); font-size: 15px; }
.uv-nctr-toast { position: absolute; inset: auto 12px 12px; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 12px; width: fit-content; min-height: 42px; margin: 0 auto; padding: 4px 14px; border-radius: 9px; background: #e9edf1; color: #11161a; font-weight: 550; animation: uv-nctr-in .2s; }
.uv-nctr .uv-nctr-toast button { min-height: 32px; padding: 0 8px; border-radius: 6px; color: #0b5e87; font-weight: 700; }
.uv-nctr-toast button:focus-visible { outline-color: #0b5e87; }
@keyframes uv-nctr-in { from { opacity: 0; transform: translateY(-6px); } }
@keyframes uv-nctr-bump { 40% { transform: scale(1.3); } }
@keyframes uv-nctr-slide { from { grid-template-rows: 0fr; opacity: 0; } to { grid-template-rows: 1fr; } }
@keyframes uv-nctr-wait { from { margin-inline-start: 0; } to { margin-inline-start: 60%; } }
@media (prefers-reduced-motion: reduce) { .uv-nctr *, .uv-nctr *::before { animation: none !important; transition: none !important; } }
`;

export type Notice = {
  id: string;
  /** the heading it sits under, such as "Today"; notices of one group come one after another */
  group: string;
  /** bold the parts that matter: <><b>Amara</b> mentioned you</> */
  title: ReactNode;
  /** "Launch · 12 min ago" */
  meta: string;
  unread?: boolean;
  /** listed under Mentions */
  mention?: boolean;
  snoozed?: boolean;
  /** a person's name, drawn as initials with the icon as a small badge */
  from?: string;
  icon?: ReactNode;
  tone?: "good" | "bad";
  text?: string;
  /** bold parts take the accent colour */
  quote?: ReactNode;
  card?: { title: string; note?: string; value?: string; picture?: ReactNode; onOpen?: () => void };
  log?: { time: string; text: string; bad?: boolean }[];
  /** shows a reply field; `replies` are the ones already sent */
  canReply?: boolean;
  replies?: string[];
  /** `result` is shown at once; without it a progress line runs until the promise settles */
  actions?: { label: string; icon?: ReactNode; primary?: boolean; result?: string; onSelect: () => Promise<unknown> }[];
  /** replaces the actions once one was taken */
  result?: { text: string; good?: boolean; onUndo?: () => Promise<unknown> };
};
export type SnoozeOption = { label: string; /** "Wed 09:00" */ until: string; value: string };
type Tab = "all" | "mentions" | "unread";
type Change = { ids: string[]; set: Partial<Notice> };
/* shows `set` until `work` settles, then gives an error message or "" */
type Save = (ids: string[], set: Partial<Notice>, work: () => Promise<unknown>) => Promise<string>;

const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const check = "m5 12.5 4.5 4.5L19 7.5", cross = "M6 6l12 12M18 6 6 18", clock = "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM12 7.5V12l3 2", ring = "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z";

/* under the button that opens it, or above when there is more room there; always inside the window */
function place(el: HTMLElement, by: Element, width: number, height: number) {
  const r = by.getBoundingClientRect(), page = document.documentElement.clientWidth, w = Math.min(width, page - 16);
  const left = getComputedStyle(by).direction === "rtl" ? r.left : r.right - w;
  const below = innerHeight - r.bottom - 14, above = r.top - 14, up = below < height && above > below;
  Object.assign(el.style, { left: `${Math.max(8, Math.min(page - w - 8, left))}px`, top: up ? "auto" : `${r.bottom + 6}px`, bottom: up ? `${innerHeight - r.top + 6}px` : "auto", maxHeight: `${up ? above : below}px` });
}

export function NotificationCenter({ notices, snoozeOptions, onRead, onReply, onSnooze, end }: {
  notices: Notice[];
  snoozeOptions: SnoozeOption[];
  onRead: (ids: string[], read: boolean) => Promise<unknown>;
  onReply: (id: string, text: string) => Promise<unknown>;
  /** keep the notice and set `snoozed`; null brings it back */
  onSnooze: (id: string, option: SnoozeOption | null) => Promise<unknown>;
  /** the line under the last notice */
  end?: string;
}) {
  const id = useId();
  const bell = useRef<HTMLButtonElement>(null), panel = useRef<HTMLElement>(null), menu = useRef<HTMLDivElement>(null), note = useRef<HTMLDivElement>(null);
  const snoozeButton = useRef<HTMLButtonElement>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [kept, setKept] = useState<string[]>([]); /* read while looking at Unread: they stay until you leave it */
  const [seen, setSeen] = useState(() => notices.map((n) => n.id));
  const [changes, setChanges] = useState<Change[]>([]);
  const [snoozing, setSnoozing] = useState("");
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);

  const live = notices.map((n) => changes.reduce((x, c) => (c.ids.includes(n.id) ? { ...x, ...c.set } : x), n)).filter((n) => !n.snoozed);
  const unread = live.filter((n) => n.unread), mentions = live.filter((n) => n.mention);
  const shown = tab === "all" ? live : tab === "mentions" ? mentions : live.filter((n) => n.unread || kept.includes(n.id));
  const fresh = notices.filter((n) => !seen.includes(n.id)).length;

  useEffect(() => {
    const fit = () => panel.current?.matches(":popover-open") && place(panel.current, bell.current!, 404, 400);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setInterval(() => { if (!note.current?.matches(":hover, :focus-within")) setToast(null); }, 6000);
    return () => clearInterval(t);
  }, [toast]);

  const save: Save = async (ids, set, work) => {
    const change = { ids, set };
    setChanges((list) => [...list, change]);
    try { await work(); return ""; } catch (e) { return reason(e); } finally { setChanges((list) => list.filter((c) => c !== change)); }
  };
  const orSay = (message: Promise<string>) => message.then((text) => { if (text) setToast({ text }); });
  function read(ids: string[], now: boolean) {
    if (tab === "unread" && ids.length === 1) setKept((k) => [...k, ids[0]]);
    return orSay(save(ids, { unread: !now }, () => onRead(ids, now)));
  }
  /* an undo shows at once too, but is sent only when the change it undoes has arrived */
  const after = (done: Promise<unknown>, ids: string[], set: Partial<Notice>, work: () => Promise<unknown>) => () => void orSay(save(ids, set, () => done.then(work)));
  const toTab = () => panel.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  function readAll() {
    const ids = unread.map((n) => n.id);
    setToast({ text: `Marked ${ids.length} as read`, undo: after(read(ids, true), ids, { unread: true }, () => onRead(ids, false)) });
    toTab(); /* the button is about to be disabled */
  }
  function snooze(option: SnoozeOption) {
    const items = [...panel.current!.querySelectorAll<HTMLElement>("article")], at = items.findIndex((el) => el.dataset.id === snoozing);
    menu.current?.hidePopover();
    flushSync(() => {
      const done = orSay(save([snoozing], { snoozed: true }, () => onSnooze(snoozing, option)));
      setToast({ text: `Snoozed until ${option.until}`, undo: after(done, [snoozing], { snoozed: false }, () => onSnooze(snoozing, null)) });
    });
    const next = items[at + 1] ?? items[at - 1];
    if (next) next.focus(); else toTab();
  }
  function go(next: Tab) { setTab(next); setKept([]); setSeen(notices.map((n) => n.id)); }
  function onTabKey(e: KeyboardEvent<HTMLElement>) {
    const all: Tab[] = ["all", "mentions", "unread"], flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1, step = { ArrowRight: flip, ArrowLeft: -flip }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (all.indexOf(tab) + step + 3) % 3;
    go(all[i]);
    (e.currentTarget.children[i] as HTMLElement).focus();
  }
  function onMenuKey(e: KeyboardEvent<HTMLElement>) {
    const items = [...e.currentTarget.querySelectorAll("button")], i = items.indexOf(document.activeElement as HTMLButtonElement);
    const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
    if (e.key === "Tab") menu.current?.hidePopover();
    if (to === undefined) return;
    e.preventDefault();
    items.at(to % items.length)?.focus();
  }

  const blank = { all: ["Nothing here right now", "Snoozed notifications come back on their own. New ones will show up here."], mentions: ["No mentions", "When someone mentions you in a comment, it lands here."], unread: ["You're all caught up", "Every notification has been read. Enjoy the calm water."] }[tab];
  return (
    <div className="uv-nctr">
      <style href="uv-notification-center" precedence="medium">{css}</style>
      <button ref={bell} type="button" className="uv-nctr-bell" popoverTarget={`${id}-panel`}>
        <Icon d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 21h4" />
        {unread.length ? <i key={fresh} data-new={fresh || undefined} aria-hidden="true">{unread.length > 9 ? "9+" : unread.length}</i> : null}
        <span className="uv-nctr-vh">Notifications<span aria-live="polite">{unread.length ? `, ${unread.length} unread` : ""}</span></span>
      </button>
      <section
        ref={panel} id={`${id}-panel`} popover="auto" role="dialog" aria-labelledby={`${id}-title`} className="uv-nctr-panel"
        onBeforeToggle={(e) => { if (e.target === e.currentTarget && e.newState === "open") { place(e.currentTarget, bell.current!, 404, 400); setSeen(notices.map((n) => n.id)); } }}
      >
        <div className="uv-nctr-top">
          <h2 id={`${id}-title`}>Notifications</h2>
          <button type="button" disabled={!unread.length} onClick={readAll}><Icon d="m2.5 12.5 4 4 8-9M11.5 16l.5.5 9-9.5" />Mark all as read</button>
        </div>
        <div className="uv-nctr-tabs" role="tablist" aria-label="Filter notifications" onKeyDown={onTabKey}>
          {([["all", "All", 0], ["mentions", "Mentions", mentions.filter((n) => n.unread).length], ["unread", "Unread", unread.length]] as const).map(([key, label, n]) => (
            <button key={key} type="button" role="tab" id={`${id}-${key}`} aria-controls={`${id}-list`} aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} onClick={() => go(key)}>{label}{n ? <small>{n}</small> : null}</button>
          ))}
        </div>
        <div className="uv-nctr-list" id={`${id}-list`} role="tabpanel" aria-labelledby={`${id}-${tab}`} onScroll={() => menu.current?.matches(":popover-open") && place(menu.current, snoozeButton.current!, 200, 150)}>
          {[...new Set(shown.map((n) => n.group))].map((group) => (
            <div key={group} role="group" aria-label={group}>
              <h3>{group}</h3>
              {shown.filter((n) => n.group === group).map((n) => (
                <div key={n.id} className="uv-nctr-row" data-new={!seen.includes(n.id) || undefined}>
                  <Item
                    n={n} save={save} onRead={(now) => read([n.id], now)} onReply={(text) => onReply(n.id, text)} menuId={`${id}-menu`} held={snoozing === n.id}
                    onSnooze={(e) => { snoozeButton.current = e.currentTarget; setSnoozing(n.id); }}
                  />
                </div>
              ))}
            </div>
          ))}
          {shown.length ? (end ? <p className="uv-nctr-end">{end}</p> : null) : (
            <div className="uv-nctr-empty">
              <svg viewBox="0 0 168 104" aria-hidden="true"><path d="M14 82c9 0 9-4 18-4s9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4 9-4 18-4 9 4 18 4M52 66h66l-9 12H61zM84 66V14M82 24C72 34 66 48 64 62h18zM86 62h22M86 18v44M142 22a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" /><path d="M86 18c12 12 20 28 22 44" stroke="var(--_a)" /></svg>
              <b>{blank[0]}</b><p>{blank[1]}</p>
            </div>
          )}
        </div>
        <div role="status" ref={note}>
          {toast ? <div className="uv-nctr-toast">{toast.text}{toast.undo ? <button type="button" onClick={() => { toTab(); setToast(null); toast.undo?.(); }}>Undo</button> : null}</div> : null}
        </div>
        <div
          ref={menu} id={`${id}-menu`} popover="auto" role="menu" aria-labelledby={`${id}-until`} className="uv-nctr-menu" onKeyDown={onMenuKey}
          onBeforeToggle={(e) => {
            if (e.newState === "open") place(e.currentTarget, snoozeButton.current!, 200, 150);
            /* browsers only do this for the outer popover */
            else if (e.currentTarget.contains(document.activeElement)) snoozeButton.current?.focus();
          }}
          onToggle={(e) => { if (e.newState === "open") e.currentTarget.querySelector("button")?.focus(); else setSnoozing(""); }}
        >
          <p id={`${id}-until`}>Snooze until</p>
          {snoozeOptions.map((o) => <button key={o.value} type="button" role="menuitem" tabIndex={-1} onClick={() => snooze(o)}>{o.label}<small>{o.until}</small></button>)}
        </div>
      </section>
    </div>
  );
}

function Item({ n, save, menuId, held, onRead, onReply, onSnooze }: { n: Notice; save: Save; menuId: string; held: boolean; onRead: (read: boolean) => void; onReply: (text: string) => Promise<unknown>; onSnooze: (e: MouseEvent<HTMLButtonElement>) => void }) {
  const el = useRef<HTMLElement>(null), id = useId();
  const [text, setText] = useState("");
  const [log, setLog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /* the pressed button is about to go, so the notice itself takes the focus */
  async function act(set: Partial<Notice>, work: () => Promise<unknown>) {
    el.current?.focus();
    setError("");
    setBusy(true);
    setError(await save([n.id], set, work));
    setBusy(false);
  }
  async function reply(e: FormEvent) {
    e.preventDefault();
    const sent = text.trim();
    if (!sent) return;
    if (n.unread) onRead(true);
    setText("");
    setError("");
    const message = await save([n.id], { replies: [...(n.replies ?? []), sent] }, () => onReply(sent));
    setError(message);
    if (message) setText((now) => (now ? `${sent} ${now}` : sent));
  }
  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return onRead(!!n.unread); }
    const items = [...e.currentTarget.closest('[role="tabpanel"]')!.querySelectorAll<HTMLElement>("article")], i = items.indexOf(e.currentTarget);
    const to = { ArrowDown: i + 1, ArrowUp: Math.max(0, i - 1), Home: 0, End: items.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    items[to]?.focus();
  }
  const card = n.card ? <>{n.card.picture}<span>{n.card.title}{n.card.note ? <small>{n.card.note}</small> : null}</span>{n.card.value ? <b>{n.card.value}</b> : null}</> : null;
  return (
    <article ref={el} className="uv-nctr-item" data-id={n.id} data-unread={n.unread || undefined} tabIndex={0} aria-labelledby={`${id}-line`} onKeyDown={onKeyDown} onClick={(e) => { if (n.unread && !(e.target as Element).closest(".uv-nctr-tools")) onRead(true); }}>
      <div className="uv-nctr-pic" data-tone={n.from ? undefined : (n.tone ?? "")} aria-hidden="true">{n.from ? <>{n.from.split(" ").map((w) => w[0]).slice(0, 2).join("")}{n.icon ? <span>{n.icon}</span> : null}</> : n.icon}</div>
      <div className="uv-nctr-body">
        <p className="uv-nctr-line" id={`${id}-line`}>{n.title}{n.unread ? <span className="uv-nctr-vh">, unread</span> : null}<small>{n.meta}</small></p>
        {n.text ? <p>{n.text}</p> : null}
        {n.quote ? <p className="uv-nctr-quote">{n.quote}</p> : null}
        {n.replies?.map((r, i) => <p key={i} className="uv-nctr-said"><b>You</b>{r}</p>)}
        {n.canReply ? <form className="uv-nctr-reply" onSubmit={reply}><input value={text} onChange={(e) => setText(e.target.value)} aria-label={`Reply to ${n.from}`} placeholder={`Reply to ${n.from?.split(" ")[0]}…`} autoComplete="off" /><button aria-label="Send reply" disabled={!text.trim()}><Icon d="M4 11.5 20.5 4 15.5 20.5l-3.5-6.5zM20.5 4l-8.5 10" /></button></form> : null}
        {n.card?.onOpen ? <button type="button" className="uv-nctr-card" onClick={n.card.onOpen}>{card}</button> : card ? <div className="uv-nctr-card">{card}</div> : null}
        {n.log && log ? <div className="uv-nctr-log" id={`${id}-log`} dir="ltr">{n.log.map((l, i) => [<span key={i}>{l.time}</span>, <div key={`${i}t`} data-bad={l.bad || undefined}>{l.text}</div>])}</div> : null}
        {n.result ? (
          <p className="uv-nctr-done" data-good={n.result.good || undefined}><Icon d={n.result.good ? check : cross} />{n.result.text}{n.result.onUndo ? <button type="button" onClick={() => act({ result: undefined }, n.result!.onUndo!)}>Undo</button> : null}</p>
        ) : busy ? <div className="uv-nctr-wait" role="progressbar" aria-label="Working" /> : n.actions || n.log ? (
          <div className="uv-nctr-acts">
            {n.log ? <button type="button" aria-expanded={log} onClick={() => setLog(!log)}><Icon d="M3.5 5h17v14h-17zM7 10l3 2.5L7 15M12 15h5" />{log ? "Hide logs" : "View logs"}</button> : null}
            {n.actions?.map((a) => <button key={a.label} type="button" data-primary={a.primary || undefined} onClick={() => act(a.result ? { result: { text: a.result, good: a.primary } } : {}, a.onSelect)}>{a.icon}{a.label}</button>)}
          </div>
        ) : null}
        {error ? <p className="uv-nctr-bad" role="alert">{error}</p> : null}
      </div>
      <div className="uv-nctr-tools" data-on={held || undefined}>
        <button type="button" aria-label={n.unread ? "Mark as read" : "Mark as unread"} title={n.unread ? "Mark as read" : "Mark as unread"} onClick={() => onRead(!!n.unread)}><Icon d={n.unread ? check : ring} /></button>
        <button type="button" aria-label="Snooze" title="Snooze" aria-haspopup="menu" popoverTarget={menuId} onClick={onSnooze}><Icon d={clock} /></button>
      </div>
    </article>
  );
}

/* invented people, teams and amounts */
const at = "M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.5 6.9";
const board = <svg viewBox="0 0 64 44" style={{ width: 64, height: 44, borderRadius: 4, stroke: "none" }} aria-hidden="true"><path fill="#1f262d" d="M0 0h64v44H0z" /><path fill="#57c4f5" d="M4 4h22v22H4z" /><path fill="#e9dcc4" d="M28 4h14v22H28z" /><path fill="#2f5d50" d="M44 4h16v10H44z" /><path fill="#d9775f" d="M44 16h16v10H44z" /><path fill="#e9edf1" d="M4 30h34v3H4z" /></svg>;
const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms));

export default function NotificationCenterExample() {
  const [notices, setNotices] = useState<Notice[]>([
    { id: "1", group: "Today", from: "Amara Nwosu", icon: <Icon d={at} />, title: <><b>Amara Nwosu</b> mentioned you in <b>EU rollout plan</b></>, meta: "Launch · 12 min ago", unread: true, mention: true, canReply: true, quote: <>Looping in <b>@Rin</b>: can you confirm the rollout order for the EU workspaces before Thursday&apos;s standup?</> },
    { id: "2", group: "Today", from: "Mateo Rossi", icon: <Icon d="M9 3h6l-1 7h-4zM4 14h16v4H4zM6 21h12" />, title: <><b>Mateo Rossi</b> asked you to approve a payment</>, meta: "Finance · 34 min ago", unread: true, card: { title: "Offsite venue deposit", note: "Lisbon, 14 to 16 May · due Friday", value: "€2,400.00" } },
    { id: "3", group: "Today", tone: "bad", icon: <Icon d="M12 4 21 19.5H3zM12 10v4.5M12 17.2v.1" />, title: <><b>Deploy failed</b> on production</>, meta: "api-gateway · 1 hr ago", unread: true, text: "Build #4182 stopped at the migrate step after 42 s.", log: [{ time: "12:04:51", text: "run migrations (14 pending)" }, { time: "12:05:29", text: 'add_billing_region: column "region" already exists', bad: true }, { time: "12:05:33", text: "step migrate exited with code 1", bad: true }] },
    { id: "4", group: "Yesterday", from: "Leilani Kahale", icon: <Icon d="M14 3.5H6v17h12V7.5zM14 3.5v4h4" />, title: <><b>Leilani Kahale</b> shared a board with you</>, meta: "Brand · Yesterday, 17:40", card: { title: "Harbor rebrand moodboard", note: "Board · 18 frames", picture: board, onOpen: () => {} } },
  ]);
  const set = (id: string, to: Partial<Notice>) => setNotices((list) => list.map((n) => (n.id === id ? { ...n, ...to } : n)));
  /* stands in for your server */
  const decide = (text: string, good: boolean) => async () => { await wait(); set("2", { result: { text, good, onUndo: async () => { await wait(); set("2", { result: undefined }); } } }); };
  const actions: Record<string, Notice["actions"]> = {
    2: [{ label: "Approve", icon: <Icon d={check} />, primary: true, result: "You approved this just now", onSelect: decide("You approved this just now", true) }, { label: "Decline", result: "You declined this just now", onSelect: decide("You declined this just now", false) }],
    3: [{ label: "Retry deploy", icon: <Icon d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4" />, onSelect: async () => { await wait(1500); throw new Error("The migrate step failed again."); } }],
  };
  useEffect(() => {
    const t = setTimeout(() => setNotices((list) => [{ id: "6", group: "Today", from: "Kofi Mensah", icon: <Icon d={at} />, title: <><b>Kofi Mensah</b> mentioned you in <b>Billing migration</b></>, meta: "Platform · Just now", unread: true, mention: true, canReply: true, quote: <><b>@Rin</b> the region column already exists in two shards. Can I drop it?</> }, ...list.filter((n) => n.id !== "6")]), 5000);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", minHeight: 300, padding: 12, borderRadius: 16, background: "#0d1013", fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <NotificationCenter
        notices={notices.map((n) => ({ ...n, actions: actions[n.id] }))} end="That is everything from the last 30 days."
        snoozeOptions={[{ label: "1 hour", until: "14:20", value: "1h" }, { label: "Tomorrow", until: "Wed 09:00", value: "1d" }, { label: "Next week", until: "Mon 09:00", value: "1w" }]}
        onRead={async (ids, read) => { await wait(); ids.forEach((id) => set(id, { unread: !read })); }}
        onReply={async (id, text) => { await wait(); if (text.includes("offline")) throw new Error("You are offline. Your reply is still here."); setNotices((list) => list.map((n) => (n.id === id ? { ...n, replies: [...(n.replies ?? []), text] } : n))); }}
        onSnooze={async (id, option) => { await wait(); set(id, { snoozed: !!option }); }}
      />
    </div>
  );
}
