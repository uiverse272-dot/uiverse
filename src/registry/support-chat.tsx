"use client";

/**
 * Support chat. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SupportChat title="Harbor Help" agent={agent} messages={messages} typing={typing} starters={["I've lost my card"]} onSend={(text, file) => api.send(text, file)} />
 *
 * You own `messages`: add the sent one inside `onSend`, before its promise resolves, and add answers when
 * they arrive. A message is on screen from the moment it is sent; if the promise rejects it stays there with
 * the error's message and a way to try again. Answers that arrive while the panel is shut are counted on
 * the button. The widget is fixed to the corner of the window, or of the nearest box with `contain: layout`.
 */
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

const css = `
.uv-sup, .uv-sup * { box-sizing: border-box; }
.uv-sup { --_a: var(--uv-accent, #1d5a92); --_on: var(--uv-on, #fff); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #18212c); --_deep: #12324f; --_soft: #5d6570; --_line: #e6e3dc; --_bub: #f0eee9; position: fixed; z-index: 50; inset-inline-end: 24px; bottom: 24px; color: var(--_ink); font-size: 14px; line-height: 1.45; font-variant-numeric: tabular-nums; }
.uv-sup button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-sup :is(h2, h3, p) { margin: 0; font-size: inherit; }
.uv-sup :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-sup svg { flex: none; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.uv-sup-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.uv-sup .uv-sup-launch { position: relative; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; background: var(--_a); color: var(--_on); box-shadow: 0 8px 20px -8px #12324f99; transition: transform .2s; }
.uv-sup-launch:active { transform: scale(.94); }
.uv-sup .uv-sup-launch svg { width: 25px; height: 25px; }
.uv-sup-launch b { position: absolute; top: -3px; inset-inline-end: -3px; min-width: 21px; padding: 0 5px; border-radius: 11px; background: #c8382b; color: #fff; font-size: 11.5px; line-height: 21px; animation: uv-sup-pop .3s; }
.uv-sup .uv-sup-peek { position: absolute; inset-inline-end: 0; bottom: 68px; display: flex; gap: 10px; width: min(270px, calc(100vw - 32px)); padding: 12px 14px; border: 1px solid var(--_line); border-radius: 14px; background: var(--_bg); box-shadow: 0 10px 28px -14px #12324f80; font-size: 13.5px; text-align: start; animation: uv-sup-rise .25s, uv-sup-gone .3s 7s forwards; }
.uv-sup-peek > span:last-child { min-width: 0; color: var(--_soft); }
.uv-sup-peek b { display: block; color: var(--_ink); font-size: 13px; }
.uv-sup-peek i { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-style: normal; }
.uv-sup-panel { position: absolute; inset-inline-end: 0; bottom: 68px; display: flex; flex-direction: column; width: min(380px, calc(100vw - 32px)); height: min(588px, calc(100dvh - 116px)); overflow: clip; border-radius: 18px; background: var(--_bg); box-shadow: 0 0 0 1px #12212c12, 0 22px 50px -20px #12283c73; transform-origin: calc(100% - 28px) calc(100% + 36px); transition: transform .34s cubic-bezier(.34, 1.36, .64, 1), opacity .18s; }
.uv-sup-panel:dir(rtl) { transform-origin: 28px calc(100% + 36px); }
.uv-sup-panel:not([data-open]) { visibility: hidden; opacity: 0; transform: translateY(30px) scale(.4); transition: transform .3s, opacity .18s, visibility 0s .3s; }
.uv-sup-hero { position: relative; padding: 14px 14px 36px 20px; padding-inline: 20px 12px; background: var(--_deep); color: #fff; }
.uv-sup-hero > svg { position: absolute; inset: auto 0 2px; width: 100%; height: 30px; color: #3a6489; stroke-width: 1.5; }
.uv-sup-hero > div { display: flex; align-items: center; gap: 8px; min-height: 36px; font-size: 15px; font-weight: 700; }
.uv-sup .uv-sup-hero h2 { margin-top: 10px; font-size: 23px; line-height: 1.22; font-weight: 650; }
.uv-sup-hero h2 span { display: block; color: #bcd0e4; font-weight: 500; }
.uv-sup-hero p { margin-top: 10px; color: #bcd0e4; font-size: 13px; }
.uv-sup-hero :focus-visible { outline-color: #fff; }
.uv-sup .uv-sup-ic { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 9px; }
.uv-sup-ic:hover { background: #8a93a133; }
.uv-sup-ic svg:dir(rtl) { transform: scaleX(-1); }
.uv-sup-home { flex: 1; min-height: 0; overflow-y: auto; padding: 16px; }
.uv-sup-field { display: flex; align-items: flex-end; gap: 4px; padding: 4px; padding-inline-start: 12px; border: 1px solid #89919b; border-radius: 13px; }
.uv-sup-field:focus-within { border-color: var(--_a); box-shadow: 0 0 0 1px var(--_a); }
.uv-sup-field textarea { flex: 1; min-width: 0; max-height: 110px; margin: 0; padding: 7px 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; line-height: 22px; resize: none; field-sizing: content; }
.uv-sup-field textarea:focus-visible { outline: 0; }
.uv-sup ::placeholder { color: #666e78; opacity: 1; }
.uv-sup .uv-sup-send { background: var(--_a); color: var(--_on); }
.uv-sup .uv-sup-send:disabled { background: #c9d3dd; color: #fff; cursor: default; }
.uv-sup-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0; }
.uv-sup-chat .uv-sup-chips { justify-content: flex-end; }
.uv-sup .uv-sup-chips button { min-height: 34px; padding: 4px 12px; border: 1px solid #bfc7d0; border-radius: 17px; color: var(--_a); font-size: 13px; font-weight: 600; text-align: start; }
.uv-sup-chips button:hover { background: #8fb0d022; }
.uv-sup .uv-sup-last { display: flex; align-items: center; gap: 10px; width: 100%; margin-top: 18px; padding: 12px 0; border-top: 1px solid var(--_line); text-align: start; }
.uv-sup-last > span:last-child, .uv-sup-who { flex: 1; min-width: 0; }
.uv-sup :is(.uv-sup-last, .uv-sup-who) :is(b, small) { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-sup :is(.uv-sup-last, .uv-sup-who) small { color: var(--_soft); font-size: 12.5px; }
.uv-sup-pic { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; color: #fff; font-size: 11.5px; font-weight: 700; }
.uv-sup-bar { display: flex; align-items: center; gap: 6px; padding: 9px; border-bottom: 1px solid var(--_line); }
.uv-sup-bar .uv-sup-ic { color: var(--_soft); }
.uv-sup-chat { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 16px 16px 6px; }
.uv-sup-chat:focus-visible { outline-offset: -2px; }
.uv-sup-day { margin-bottom: 14px !important; color: var(--_soft); font-size: 12.5px; text-align: center; }
.uv-sup-sys { display: flex; align-items: center; gap: 10px; margin: 4px 0 14px !important; color: var(--_soft); font-size: 12.5px; text-align: center; }
.uv-sup-sys::before, .uv-sup-sys::after { content: ""; flex: 1; min-width: 12px; height: 1px; background: var(--_line); }
.uv-sup-grp { position: relative; display: grid; justify-items: start; gap: 4px; margin-bottom: 14px; padding-inline-start: 38px; }
.uv-sup-grp > .uv-sup-pic { position: absolute; inset-inline-start: 0; bottom: 0; width: 29px; height: 29px; font-size: 10.5px; }
.uv-sup-grp > small, .uv-sup-rcpt { color: var(--_soft); font-size: 12px; }
.uv-sup-grp > small b { color: var(--_ink); font-weight: 600; }
.uv-sup-bub { max-width: 88%; padding: 9px 12px; border-radius: 16px; background: var(--_bub); overflow-wrap: anywhere; white-space: pre-wrap; animation: uv-sup-rise .25s; }
.uv-sup-grp[data-me] { justify-items: end; padding: 0; }
.uv-sup-grp[data-me] .uv-sup-bub { background: var(--_a); color: var(--_on); }
.uv-sup-grp[data-me] .uv-sup-bub[data-bad] { background: var(--_bub); color: var(--_ink); }
.uv-sup-file { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.uv-sup-file b { min-width: 0; overflow: hidden; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.uv-sup-bad { color: #b3261e; font-size: 12.5px; }
.uv-sup-grp .uv-sup-bad { text-align: end; }
.uv-sup .uv-sup-bad button { min-height: 24px; margin-inline-start: 8px; color: var(--_a); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.uv-sup-typing { display: flex; gap: 4px; padding: 14px; border-radius: 16px; background: var(--_bub); }
.uv-sup-typing i { width: 6px; height: 6px; border-radius: 50%; background: #7d848c; animation: uv-sup-blink 1.1s infinite; }
.uv-sup-typing i:nth-child(2) { animation-delay: .15s; }
.uv-sup-typing i:nth-child(3) { animation-delay: .3s; }
.uv-sup-foot { padding: 10px 12px 12px; border-top: 1px solid var(--_line); }
.uv-sup-foot > .uv-sup-file { width: fit-content; max-width: 100%; margin-bottom: 8px; padding: 3px 3px 3px 10px; padding-inline: 10px 3px; border-radius: 10px; background: var(--_bub); }
.uv-sup-foot > .uv-sup-file .uv-sup-ic { width: 28px; height: 28px; }
.uv-sup-note { margin-top: 8px !important; color: #666e78; font-size: 12px; text-align: center; }
.uv-sup-row { display: flex; gap: 8px; margin-top: 12px; }
.uv-sup .uv-sup-btn { flex: 1; min-height: 42px; padding: 0 12px; border-radius: 10px; background: var(--_bub); font-weight: 600; }
.uv-sup .uv-sup-btn[data-main] { background: var(--_a); color: var(--_on); }
.uv-sup .uv-sup-btn:disabled { opacity: .5; cursor: default; }
.uv-sup-rate { margin: 0 0 12px; padding: 0; border: 0; text-align: center; }
.uv-sup-rate legend { width: 100%; padding: 0; font-size: 15px; font-weight: 650; }
.uv-sup-faces { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin: 10px 0; }
.uv-sup-faces label { position: relative; display: grid; justify-items: center; gap: 3px; padding: 8px 0 6px; border-radius: 10px; color: var(--_soft); font-size: 11.5px; cursor: pointer; }
.uv-sup-faces input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.uv-sup .uv-sup-faces svg { width: 30px; height: 30px; stroke-width: 1.6; }
.uv-sup-faces label:hover { background: var(--_bub); }
.uv-sup-faces label:has(:checked) { background: #e6eef7; color: var(--_a); font-weight: 600; }
.uv-sup-faces label:has(:focus-visible) { outline: 2px solid var(--_a); }
.uv-sup-rate textarea { display: block; width: 100%; height: 60px; margin: 0 0 8px; padding: 8px 10px; border: 1px solid #89919b; border-radius: 10px; background: none; color: inherit; font: inherit; resize: none; }
@keyframes uv-sup-pop { from { transform: scale(.4); } }
@keyframes uv-sup-rise { from { opacity: 0; transform: translateY(6px); } }
@keyframes uv-sup-gone { to { opacity: 0; visibility: hidden; } }
@keyframes uv-sup-blink { 0%, 60%, 100% { opacity: .4; } 30% { opacity: 1; transform: translateY(-2px); } }
@media (max-width: 560px) { .uv-sup { inset-inline-end: 16px; bottom: 16px; } .uv-sup-panel { position: fixed; z-index: 1; inset: 0; width: auto; height: auto; border-radius: 0; } }
@media (prefers-reduced-motion: reduce) { .uv-sup, .uv-sup * { animation: none !important; transition: none !important; } }
`;

export type ChatMessage = {
  id: string;
  /** "me" is the visitor; "note" is a line across the thread, such as "Nadia joined"; anything else is a name */
  from: "me" | "note" | (string & {});
  time: string;
  text?: string;
  file?: { name: string; size: number };
  /** anything of your own under the text: a card to freeze, an order, a map */
  content?: ReactNode;
  /** a message of the visitor that was seen */
  read?: boolean;
};
type Draft = { key: number; text: string; file?: File; error?: string };

const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";
const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const cross = "M6 6l12 12M18 6 6 18", arrow = "M5 12h13M13 6l6 6-6 6", back = "M15 6l-6 6 6 6", down = "M6 9l6 6 6-6", page = "M7 3h7l4 4v14H7zM14 3v4h4", clip = "M20 11.5l-7.8 7.8a5 5 0 0 1-7-7l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4", bubble = "M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12zM8.5 11h.01M12 11h.01M15.5 11h.01";
const wave = "c32 0 32-10 63-10s32 10 64 10 31-10 63-10 32 10 63 10 32-10 64-10 31 10 63 10";
const inks = ["#a14d3a", "#2f6f5e", "#6b5a8e", "#12324f", "#7a4b2a"];
const Picture = ({ name }: { name: string }) => <span className="uv-sup-pic" aria-hidden="true" style={{ background: inks[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % inks.length] }}>{name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>;
const Attached = ({ name, bytes }: { name: string; bytes: number }) => <span className="uv-sup-file"><Icon d={page} /><b>{name}</b>{size(bytes)}</span>;
const moods = [["Awful", "M8.5 16.5c2-2.5 5-2.5 7 0"], ["Poor", "M9 15.8c1.8-1 4.2-1 6 0"], ["OK", "M9 15.5h6"], ["Good", "M9 14.8c1.8 1.2 4.2 1.2 6 0"], ["Great", "M8 14c2 3.5 6 3.5 8 0"]];

export function SupportChat({ title, greeting = "Hello.", question = "What can we help you with?", intro, starters = [], agent, messages, typing = false, replies = [], onSend, ended = false, onEnd, onRate, onRestart, footnote, accept = "image/*,.pdf", maxFileSize = 10e6, day }: {
  title: string;
  greeting?: string;
  question?: string;
  /** who is there and how fast they answer */
  intro?: ReactNode;
  /** first messages to pick from */
  starters?: string[];
  /** who is answering now; change it when a person takes over */
  agent: { name: string; note?: string };
  messages: ChatMessage[];
  typing?: boolean;
  /** answers to pick from, under the last message */
  replies?: string[];
  onSend: (text: string, file?: File) => Promise<unknown>;
  ended?: boolean;
  /** leave it out to hide the End button */
  onEnd?: () => Promise<unknown>;
  /** 1 to 5; leave it out to skip the rating */
  onRate?: (score: number, comment: string) => Promise<unknown>;
  /** clears `messages` and `ended` */
  onRestart?: () => void;
  footnote?: string;
  accept?: string;
  /** in bytes */
  maxFileSize?: number;
  /** the line above the first message */
  day?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null), thread = useRef<HTMLDivElement>(null), picker = useRef<HTMLInputElement>(null);
  const next = useRef(0), follow = useRef(true);
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState(!messages.length);
  const [seen, setSeen] = useState(messages.length); /* how many were there when the thread was last on screen */
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const [asking, setAsking] = useState(false); /* "End this chat?" */
  const [busy, setBusy] = useState(false);
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [rated, setRated] = useState(false);

  const visible = open && !home;
  const missed = visible ? [] : messages.slice(seen).filter((m) => m.from !== "me" && m.from !== "note");
  const last = messages.findLast((m) => m.from !== "note");
  const says = (m: ChatMessage) => m.text ?? m.file?.name ?? "New message";

  useEffect(() => {
    const el = thread.current;
    if (el && visible && follow.current) el.scrollTop = el.scrollHeight;
  }, [visible, messages, drafts, typing, replies.length, ended]);

  /* the field may only exist after the change is drawn */
  function show(change: () => void, target = "textarea") {
    flushSync(change);
    root.current?.querySelector<HTMLElement>(`.uv-sup-panel ${target}`)?.focus({ preventScroll: true });
  }
  function shut() { setOpen(false); if (!home) setSeen(messages.length); root.current?.querySelector<HTMLElement>(".uv-sup-launch")?.focus(); }
  function toHome() { setSeen(messages.length); show(() => setHome(true)); }
  const drop = (d: Draft) => setDrafts((l) => l.filter((x) => x.key !== d.key));
  async function send(words: string, attached?: File, key = ++next.current) {
    const draft: Draft = { key, text: words, file: attached };
    follow.current = true;
    drop(draft);
    setDrafts((l) => [...l, draft]);
    try { await onSend(words, attached); drop(draft); } catch (e) { setDrafts((l) => l.map((x) => (x === draft ? { ...x, error: reason(e) } : x))); }
  }
  function submit(e?: FormEvent) {
    e?.preventDefault();
    const words = text.trim();
    if (!words && !file) return;
    void send(words, file);
    show(() => { setText(""); setFile(undefined); setError(""); setHome(false); });
  }
  const say = (words: string) => { void send(words); show(() => setHome(false)); };
  function onKeyDown(e: KeyboardEvent) { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }
  function pick(f?: File) {
    if (!f) return;
    if (f.size > maxFileSize) return setError(`${f.name} is ${size(f.size)}. The limit is ${size(maxFileSize)}.`);
    setError("");
    show(() => setFile(f));
  }
  async function attempt(work: () => Promise<unknown>, then: () => void) {
    setBusy(true);
    setError("");
    try { await work(); then(); thread.current?.focus(); } catch (e) { setError(reason(e)); }
    setBusy(false);
  }

  const groups: ChatMessage[][] = [];
  for (const m of messages) { const g = groups.at(-1); if (g && g[0].from === m.from && m.from !== "note") g.push(m); else groups.push([m]); }
  const mine = messages.findLast((m) => m.from === "me");
  const field = (label: string, placeholder: string, extra?: ReactNode) => (
    <form className="uv-sup-field" onSubmit={submit}>
      <textarea rows={1} aria-label={label} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} />
      {extra}
      <button className="uv-sup-ic uv-sup-send" aria-label="Send" disabled={!text.trim() && !file}><Icon d={arrow} /></button>
    </form>
  );
  const alert = error ? <p className="uv-sup-bad" role="alert">{error}</p> : null;

  return (
    <div className="uv-sup" ref={root}>
      <style href="uv-support-chat" precedence="medium">{css}</style>
      <section id={`${id}-panel`} className="uv-sup-panel" data-open={open || undefined} role="dialog" aria-label={title} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); if (asking) show(() => setAsking(false)); else shut(); } }}>
        {home ? (
          <>
            <div className="uv-sup-hero">
              <svg viewBox="0 0 380 46" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 16${wave}M0 32${wave}M0 46${wave}`} /></svg>
              <div><span style={{ flex: 1 }}>{title}</span><button type="button" className="uv-sup-ic" aria-label="Close" onClick={shut}><Icon d={cross} /></button></div>
              <h2>{greeting}<span>{question}</span></h2>
              {intro ? <p>{intro}</p> : null}
            </div>
            <div className="uv-sup-home">
              {ended ? null : field("Start a conversation", "Tell us in your own words")}
              {ended || last ? null : <div className="uv-sup-chips" role="group" aria-label="Start with">{starters.map((s) => <button key={s} type="button" onClick={() => say(s)}>{s}</button>)}</div>}
              {last ? (
                <button type="button" className="uv-sup-last" onClick={() => show(() => setHome(false), ended ? ".uv-sup-chat" : "textarea")}>
                  <Picture name={last.from === "me" ? "You" : last.from} /><span><b>{last.from === "me" ? "Your conversation" : last.from}{missed.length ? `, ${missed.length} new` : ""}</b><small>{says(last)}</small></span>
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <div className="uv-sup-bar">
              <button type="button" className="uv-sup-ic" aria-label="Back" onClick={toHome}><Icon d={back} /></button>
              <Picture name={agent.name} />
              <div className="uv-sup-who"><b>{agent.name}</b>{agent.note ? <small>{agent.note}</small> : null}</div>
              {onEnd && !ended ? <button type="button" className="uv-sup-ic" style={{ width: "auto", padding: "0 10px" }} onClick={() => show(() => setAsking(true), "[data-keep]")}>End</button> : null}
              <button type="button" className="uv-sup-ic" aria-label="Minimise" onClick={shut}><Icon d="M6 12h12" /></button>
            </div>
            <div className="uv-sup-chat" ref={thread} role="log" aria-label="Conversation" tabIndex={0} onScroll={(e) => { const t = e.currentTarget; follow.current = t.scrollHeight - t.scrollTop - t.clientHeight < 80; }}>
              {day ? <p className="uv-sup-day">{day}</p> : null}
              {groups.map((g) => {
                const { from, id: key, time } = g[0], me = from === "me";
                if (from === "note") return <p key={key} className="uv-sup-sys"><span>{g[0].text}</span></p>;
                return (
                  <div key={key} className="uv-sup-grp" data-me={me || undefined}>
                    {me ? null : <><Picture name={from} /><small><b>{from}</b> · {time}</small></>}
                    {g.map((m) => [
                      m.text || m.file ? <div key={m.id} className="uv-sup-bub" dir="auto">{m.file ? <Attached name={m.file.name} bytes={m.file.size} /> : null}{m.text}</div> : null,
                      m.content ? <div key={`${m.id}c`} style={{ width: "100%" }}>{m.content}</div> : null,
                      m === mine && !drafts.length ? <span key={`${m.id}r`} className="uv-sup-rcpt" style={{ color: m.read ? "var(--_a)" : undefined }}>{m.read ? "Read" : "Sent"} {m.time}</span> : null,
                    ])}
                  </div>
                );
              })}
              {drafts.map((d) => (
                <div key={d.key} className="uv-sup-grp" data-me>
                  <div className="uv-sup-bub" data-bad={d.error ? "" : undefined} dir="auto">{d.file ? <Attached name={d.file.name} bytes={d.file.size} /> : null}{d.text}</div>
                  {d.error ? <p className="uv-sup-bad">Not sent. {d.error}<button type="button" onClick={() => { root.current?.querySelector("textarea")?.focus(); void send(d.text, d.file, d.key); }}>Try again</button></p> : <span className="uv-sup-rcpt">Sending…</span>}
                </div>
              ))}
              {typing ? <div className="uv-sup-grp"><Picture name={agent.name} /><div className="uv-sup-typing"><span className="uv-sup-vh">{agent.name} is typing</span><i /><i /><i /></div></div> : replies.length && !ended ? <div className="uv-sup-chips" role="group" aria-label="Suggested replies">{replies.map((r) => <button key={r} type="button" onClick={() => say(r)}>{r}</button>)}</div> : null}
            </div>
            <div className="uv-sup-foot">
              {ended ? (
                <>
                  {onRate && !rated ? (
                    <form onSubmit={(e) => { e.preventDefault(); void attempt(() => onRate(score, comment.trim()), () => setRated(true)); }}>
                      <fieldset className="uv-sup-rate" disabled={busy}>
                        <legend>How was this chat?</legend>
                        <div className="uv-sup-faces">{moods.map(([label, d], i) => <label key={label}><input type="radio" name={`${id}-score`} checked={score === i + 1} onChange={() => setScore(i + 1)} /><Icon d={`M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.5v.01M15 9.5v.01${d}`} />{label}</label>)}</div>
                        {score ? <><textarea aria-label="Anything to add?" placeholder="Anything to add? (optional)" value={comment} onChange={(e) => setComment(e.target.value)} /><button className="uv-sup-btn" data-main style={{ width: "100%" }}>{busy ? "Sending…" : "Send rating"}</button></> : null}
                      </fieldset>
                    </form>
                  ) : <p className="uv-sup-day" role="status">{rated ? "Thank you. Your rating was sent." : "This chat has ended."}</p>}
                  {alert}
                  {onRestart ? <button type="button" className="uv-sup-btn" style={{ width: "100%" }} onClick={() => { onRestart(); show(() => { setHome(true); setDrafts([]); setSeen(0); setScore(0); setComment(""); setRated(false); setError(""); }); }}>Start a new conversation</button> : null}
                </>
              ) : asking ? (
                <div role="group" aria-label="End this chat?">
                  <b>End this chat?</b>
                  {alert}
                  <div className="uv-sup-row"><button type="button" className="uv-sup-btn" data-keep disabled={busy} onClick={() => show(() => { setAsking(false); setError(""); })}>Keep chatting</button><button type="button" className="uv-sup-btn" data-main disabled={busy} onClick={() => attempt(onEnd!, () => setAsking(false))}>{busy ? "Ending…" : "End chat"}</button></div>
                </div>
              ) : (
                <>
                  {file ? <div className="uv-sup-file"><Icon d={page} /><b>{file.name}</b>{size(file.size)}<button type="button" className="uv-sup-ic" aria-label={`Remove ${file.name}`} onClick={() => show(() => setFile(undefined))}><Icon d={cross} /></button></div> : null}
                  {field("Message", "Write a message…", <><input ref={picker} type="file" hidden accept={accept} aria-label="File" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} /><button type="button" className="uv-sup-ic" aria-label="Attach a file" onClick={() => picker.current?.click()}><Icon d={clip} /></button></>)}
                  {alert}
                  {footnote ? <p className="uv-sup-note">{footnote}</p> : null}
                </>
              )}
            </div>
          </>
        )}
      </section>
      {missed.length && !open ? <button key={missed.at(-1)!.id} type="button" className="uv-sup-peek" tabIndex={-1} aria-hidden="true" onClick={() => show(() => { setOpen(true); setHome(false); })}><Picture name={missed.at(-1)!.from} /><span><b>{missed.at(-1)!.from}</b><i>{says(missed.at(-1)!)}</i></span></button> : null}
      <button type="button" className="uv-sup-launch" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => (open ? shut() : show(() => { setOpen(true); if (missed.length) setHome(false); }))}>
        <Icon d={open ? down : bubble} />
        <span className="uv-sup-vh">{title}<span aria-live="polite">{missed.length ? `, ${missed.length} new. ${says(missed.at(-1)!)}` : ""}</span></span>
        {missed.length ? <b key={missed.length} aria-hidden="true">{missed.length}</b> : null}
      </button>
    </div>
  );
}

/* everything below is a made-up bank with scripted answers: replace it with your own service */
function LostCard() {
  const [frozen, setFrozen] = useState(false);
  const button = { width: "100%", minHeight: 40, borderRadius: 10, background: frozen ? "#f0eee9" : "#1d5a92", color: frozen ? "#18212c" : "#fff", fontWeight: 600 };
  return (
    <div style={{ width: "min(268px, 100%)", overflow: "hidden", border: "1px solid #e6e3dc", borderRadius: 14 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 92, padding: 14, background: frozen ? "#d6e3ef" : "#12324f", color: frozen ? "#12324f" : "#fff", transition: "background .3s, color .3s", fontSize: 13 }}><b>Harbor Debit</b><span dir="ltr" style={{ textAlign: "start" }}>•••• 4127</span></div>
      <div style={{ padding: 14 }}><p aria-live="polite" style={{ marginBottom: 10, fontSize: 13 }}>Everyday Account · {frozen ? "Frozen" : "Active"}</p><button type="button" style={button} onClick={() => setFrozen(!frozen)}>{frozen ? "Unfreeze card" : "Freeze card"}</button></div>
    </div>
  );
}
const assistant = { name: "Harbor Assistant", note: "Usually answers in seconds" }, nadia = { name: "Nadia Rahman", note: "Card team" };

export default function SupportChatExample() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [agent, setAgent] = useState(assistant);
  const [ended, setEnded] = useState(false);
  const next = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const add = (...list: Omit<ChatMessage, "id" | "time">[]) => { const made = list.map((m) => ({ ...m, id: String(++next.current), time: "14:32" })); setMessages((l) => [...l.map((m) => (made[0].from === "me" ? m : { ...m, read: true })), ...made]); };
  function answer(text: string, file?: File) {
    clearTimeout(timer.current);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      const from = agent.name;
      if (/person/i.test(text) && agent !== nadia) { setAgent(nadia); add({ from: "note", text: "Nadia Rahman joined from the card team" }, { from: nadia.name, text: "Hi, Nadia here. I've read through the chat. How can I help?" }); }
      else if (file) add({ from, text: "Got the file, thanks. I've added it to your case." });
      else if (/lost|card/i.test(text)) add({ from, text: "Sorry to hear that. I can freeze it now: nothing can be spent on it while it's frozen, and you can unfreeze it any time.", content: <LostCard /> });
      else add({ from, text: "I can help with cards, payments and your details, or find you someone from the team." });
    }, 1400);
  }
  const wait = (ms = 400) => new Promise((r) => setTimeout(r, ms));
  return (
    <div style={{ position: "relative", contain: "layout", height: 700, borderRadius: 16, background: "#f3f1ec", fontFamily: '"Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <SupportChat
        title="Harbor Help" greeting="Good afternoon, Amaru." intro="Nadia, Tomás and Yuki are on today. People reply in about 3 minutes." starters={["I've lost my card", "New address", "I don't recognise a payment"]}
        agent={agent} messages={messages} typing={typing} ended={ended} day="Today" footnote="Never share your full card number or PIN in chat."
        replies={messages.length && agent !== nadia ? ["Talk to a person"] : []}
        onSend={async (text, file) => { await wait(); if (text.includes("offline")) throw new Error("You are offline."); add({ from: "me", text, file }); answer(text, file); }}
        onEnd={async () => { await wait(); clearTimeout(timer.current); setTyping(false); setEnded(true); }}
        onRate={() => wait()}
        onRestart={() => { setMessages([]); setEnded(false); setAgent(assistant); }}
      />
    </div>
  );
}
