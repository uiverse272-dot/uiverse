"use client";

/**
 * FAQ accordion. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Faq title="Help with your care" topics={[{ id: "visits", name: "Visits", items: [{ id: "book", question: "How do I book?", answer: ["Choose [Book a visit]."] }] }]} />
 *
 * Search marks the words it finds and opens the answers they are in; the topic counts follow along.
 * `/page#book` opens that question. Answers are native details elements and every topic is in the
 * server's HTML, so without JavaScript the whole list is there to read.
 */
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

const css = `
.uv-fqac, .uv-fqac * { box-sizing: border-box; }
.uv-fqac { --_a: var(--uv-accent, #0d5c57); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #17211f); --_r: var(--uv-radius, 12px); --_soft: #5b6764; --_line: #d3cfc4; --_wash: color-mix(in srgb, var(--_a) 11%, var(--_bg)); --_hum: "Avenir Next", "Segoe UI", system-ui, sans-serif; container-type: inline-size; color: var(--_ink); font: 15px/1.55 system-ui, "Segoe UI", Roboto, sans-serif; font-variant-numeric: tabular-nums; interpolate-size: allow-keywords; }
.uv-fqac :where(h2, h3, h4, p, button, input, small) { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.uv-fqac :where(button) { cursor: pointer; }
.uv-fqac :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-fqac [hidden] { display: none; }
.uv-fqac svg { flex: none; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.uv-fqac-in { display: grid; grid-template-columns: 284px minmax(0, 1fr); gap: 48px; align-items: start; }
.uv-fqac-side { display: grid; gap: 24px; }
.uv-fqac h2 { font: 600 32px/1.12 var(--_hum); letter-spacing: -.02em; text-wrap: balance; }
.uv-fqac h2 + p { margin-top: 8px; color: var(--_soft); }
.uv-fqac-search { position: relative; color: var(--_soft); }
.uv-fqac-search > svg { position: absolute; top: 14px; inset-inline-start: 14px; pointer-events: none; }
.uv-fqac-search input { width: 100%; height: 48px; padding-inline: 44px 74px; border: 1px solid var(--_line); border-radius: calc(var(--_r) - 2px); background: var(--_bg); color: var(--_ink); appearance: none; transition: border-color .15s; }
.uv-fqac-search input::placeholder { color: var(--_soft); opacity: 1; }
.uv-fqac-search input::-webkit-search-cancel-button { display: none; }
.uv-fqac .uv-fqac-search input:focus { border-color: var(--_a); outline: 0; box-shadow: 0 0 0 3px color-mix(in srgb, var(--_a) 18%, transparent); }
.uv-fqac-search :is(kbd, button) { position: absolute; top: 12px; inset-inline-end: 10px; min-width: 24px; height: 24px; border-radius: 6px; font-size: 13px; line-height: 22px; text-align: center; }
.uv-fqac-search kbd { border: 1px solid var(--_line); font-family: inherit; pointer-events: none; }
.uv-fqac-search button { padding: 0 8px; text-decoration: underline; text-underline-offset: 3px; }
.uv-fqac-tabs { display: grid; gap: 2px; }
.uv-fqac-tabs button { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 6px 12px; border-radius: 8px; text-align: start; transition: background .15s; }
.uv-fqac-tabs button:hover { background: #0000000a; }
.uv-fqac-tabs button > span { flex: 1; }
.uv-fqac-tabs small { min-width: 28px; padding: 0 7px; border-radius: 11px; background: #0000000d; color: var(--_soft); font-size: 12.5px; line-height: 22px; text-align: center; }
.uv-fqac-tabs button[aria-selected="true"] { background: var(--_bg); box-shadow: 0 0 0 1px var(--_line); color: var(--_a); font-weight: 600; }
.uv-fqac-tabs [aria-selected="true"] small { background: var(--_wash); color: inherit; font-weight: 500; }
.uv-fqac-more { padding: 16px 12px 0; border-top: 1px solid var(--_line); color: var(--_soft); font-size: 14px; }
.uv-fqac a { display: inline-block; padding: 5px 0; color: var(--_a); font-weight: 600; text-underline-offset: 3px; }
.uv-fqac-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 16px; padding-bottom: 16px; }
.uv-fqac-head h3 { font: 600 20px/1.3 var(--_hum); }
.uv-fqac-head p { color: var(--_soft); font-size: 13px; }
.uv-fqac-list { border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_bg); }
.uv-fqac-list > p { padding: 16px 20px; color: var(--_soft); }
.uv-fqac-item + .uv-fqac-item { border-top: 1px solid var(--_line); }
.uv-fqac-item { scroll-margin-top: 16px; }
.uv-fqac-item[hidden] + .uv-fqac-item:not(.uv-fqac-item:not([hidden]) ~ *) { border-top: 0; }
.uv-fqac summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 20px; border-radius: var(--_r); font-size: 16px; font-weight: 600; line-height: 1.4; list-style: none; cursor: pointer; }
.uv-fqac summary::-webkit-details-marker { display: none; }
.uv-fqac summary:focus-visible { outline-offset: -2px; }
.uv-fqac summary i { flex: none; display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--_line); border-radius: 50%; color: var(--_soft); transition: background .2s, color .2s; }
.uv-fqac summary i::before, .uv-fqac summary i::after { content: ""; grid-area: 1 / 1; width: 12px; height: 1.6px; background: currentColor; transition: transform .28s; }
.uv-fqac summary i::after { transform: rotate(90deg); }
.uv-fqac summary:hover i { border-color: var(--_a); color: var(--_a); }
.uv-fqac [open] > summary i { border-color: var(--_a); background: var(--_a); color: var(--uv-on, #fff); }
.uv-fqac [open] > summary i::after { transform: rotate(180deg); }
.uv-fqac details::details-content { height: 0; overflow: clip; transition: height .3s cubic-bezier(.2, .7, .2, 1), content-visibility .3s allow-discrete; }
.uv-fqac details[open]::details-content { height: auto; }
.uv-fqac-answer { max-width: 64ch; padding: 0 20px; overflow-wrap: anywhere; }
.uv-fqac-answer p + p { margin-top: 10px; }
.uv-fqac-answer b { font-weight: 600; }
.uv-fqac mark { border-radius: 3px; background: #f6df98; color: #17211f; }
.uv-fqac-foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 16px; min-height: 58px; margin: 16px 20px 0; padding: 10px 0; border-top: 1px dashed var(--_line); color: var(--_soft); font-size: 13.5px; }
.uv-fqac-foot > div { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; outline: 0; }
.uv-fqac-foot button, .uv-fqac-miss button { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; border: 1px solid var(--_line); border-radius: 8px; color: var(--_ink); font-weight: 500; }
.uv-fqac :is(.uv-fqac-foot, .uv-fqac-miss) button:hover { border-color: var(--_a); color: var(--_a); }
.uv-fqac-foot > button { margin-inline-start: auto; border-color: transparent; color: var(--_soft); }
.uv-fqac-foot svg { width: 16px; height: 16px; }
.uv-fqac-miss { display: grid; justify-items: center; gap: 6px; padding: 32px 24px 36px; border: 1px dashed var(--_line); border-radius: var(--_r); background: var(--_bg); text-align: center; }
.uv-fqac-miss h4 { font: 600 18px/1.35 var(--_hum); overflow-wrap: anywhere; }
.uv-fqac-miss > p { color: var(--_soft); }
.uv-fqac-miss > div { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 12px; }
.uv-fqac .uv-fqac-miss button { min-height: 44px; padding: 0 16px; font-weight: 600; }
@container (max-width: 760px) { .uv-fqac-in { grid-template-columns: minmax(0, 1fr); gap: 28px; } .uv-fqac-tabs { grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: 8px; } .uv-fqac-tabs button { background: var(--_bg); box-shadow: 0 0 0 1px var(--_line); } .uv-fqac-tabs button[aria-selected="true"] { box-shadow: 0 0 0 2px var(--_a); } .uv-fqac-more { display: none; } .uv-fqac h2 { font-size: 28px; } }
@media (prefers-reduced-motion: reduce) { .uv-fqac *, .uv-fqac *::before, .uv-fqac *::after, .uv-fqac details::details-content { transition: none !important; } }
`;
/* with no script there is nothing to search or switch with, so every topic is shown */
const plainCss = ".uv-fqac-topic[hidden] { display: block !important; margin-top: 32px; } .uv-fqac-search, .uv-fqac-tabs, .uv-fqac-foot { display: none !important; }";

export type Question = { /** the part after # in a link to it, so it must be unique on the page */ id: string; question: string; /** paragraphs; [words in brackets] are bold, for names of buttons and pages */ answer: string[] };
export type Topic = { id: string; name: string; /** the d of a 24px outline icon */ icon?: string; /** beside the name, such as who checked the answers */ note?: string; items: Question[] };

/* accents and case never stop a match; NFC keeps the letters at the same index as in the text */
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();
const count = (n: number) => `${n} ${n === 1 ? "question" : "questions"}`;
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  const find = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g"), out = [];
  let last = 0;
  for (const m of fold(text).matchAll(find)) {
    out.push(text.slice(last, m.index), <mark key={m.index}>{text.slice(m.index, m.index + m[0].length)}</mark>);
    last = m.index + m[0].length;
  }
  return [...out, text.slice(last)];
}

type VoteProps = { onVote: (id: string, helpful: boolean, reason?: string) => unknown; id: string; reasons: string[] };
function Vote({ onVote, id, reasons }: VoteProps) {
  const [step, setStep] = useState<"ask" | "why" | "thanks">("ask");
  const [failed, setFailed] = useState("");
  const box = useRef<HTMLDivElement>(null);
  async function send(helpful: boolean, reason?: string) {
    setFailed("");
    box.current?.focus(); /* the button pressed is about to go */
    setStep("thanks");
    try { await onVote(id, helpful, reason); } catch (e) { setStep("ask"); setFailed(e instanceof Error ? e.message : String(e)); }
  }
  return (
    <div ref={box} role="group" aria-label="Was this helpful?" tabIndex={-1}>
      <span aria-live="polite">{failed || (step === "ask" ? "Was this helpful?" : step === "why" ? "What was missing?" : "Thanks for telling us.")}</span>
      {step === "ask" ? <>
        <button type="button" onClick={() => send(true)}>Yes</button>
        <button type="button" onClick={() => { if (!reasons.length) return send(false); box.current?.focus(); setStep("why"); }}>No</button>
      </> : null}
      {step === "why" ? reasons.map((r) => <button key={r} type="button" onClick={() => send(false, r)}>{r}</button>) : null}
    </div>
  );
}

function CopyLink({ id }: { id: string }) {
  const [said, setSaid] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    const url = new URL(location.href);
    url.hash = id;
    try { await navigator.clipboard.writeText(url.href); setSaid("Link copied"); } catch { setSaid("Couldn't copy"); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaid(""), 1800);
  }
  return <button type="button" onClick={copy}><Icon d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" /><span aria-live="polite">{said || "Copy link"}</span></button>;
}

export function Faq({ title, intro, topics, open: start = topics[0]?.items.slice(0, 1).map((i) => i.id) ?? [], onVote, reasons = ["Not clear", "Didn't answer my question", "Out of date"], contact, placeholder = "Search questions" }: {
  title: string;
  intro?: string;
  topics: Topic[];
  /** ids of the questions that start open; the first one by default */
  open?: string[];
  /** asks "Was this helpful?" under each answer; a rejection is shown there */
  onVote?: VoteProps["onVote"];
  /** offered after a No */
  reasons?: string[];
  /** the way to a person, beside the list and when nothing matches */
  contact?: { note: string; label: string; href: string };
  placeholder?: string;
}) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(topics[0]?.id);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(start);
  const [found, setFound] = useState<string[]>([]); /* open during a search, so clearing it brings back what was open */

  const split = (text: string) => [...new Set(fold(text).split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length);
  const answerOf = (item: Question) => fold(item.answer.join(" ").replace(/[[\]]/g, ""));
  const matches = (item: Question, words: string[]) => words.every((w) => fold(item.question).includes(w) || answerOf(item).includes(w));
  const words = split(query), searching = words.length > 0;
  const counts = topics.map((t) => t.items.filter((i) => matches(i, words)).length);
  const elsewhere = topics.filter((t, i) => t.id !== at && counts[i]);
  const shown = searching ? found : open;

  function search(text: string) {
    const next = split(text);
    setQuery(text);
    setFound(topics.flatMap((t) => t.items).filter((i) => matches(i, next) && (open.includes(i.id) || next.some((w) => answerOf(i).includes(w)))).map((i) => i.id));
  }
  const clear = () => { search(""); input.current?.focus(); };
  const toggle = (id: string, on: boolean) => (searching ? setFound : setOpen)((ids) => (on === ids.includes(id) ? ids : on ? [...ids, id] : ids.filter((x) => x !== id)));

  /* a link to one question */
  useEffect(() => {
    const follow = () => {
      const id = decodeURIComponent(location.hash.slice(1)), topic = topics.find((t) => t.items.some((i) => i.id === id));
      if (!topic) return;
      flushSync(() => { setQuery(""); setAt(topic.id); setOpen((ids) => (ids.includes(id) ? ids : [...ids, id])); });
      document.getElementById(id)?.scrollIntoView();
    };
    const first = requestAnimationFrame(follow);
    addEventListener("hashchange", follow);
    return () => { cancelAnimationFrame(first); removeEventListener("hashchange", follow); };
  }, [topics]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || (e.target as Element).closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      input.current?.focus();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);

  function onTabKey(e: React.KeyboardEvent, i: number) {
    const n = topics.length, to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(topics[to].id);
    (tabs.current!.children[to] as HTMLElement).focus();
  }

  return (
    <div className="uv-fqac">
      <style href="uv-faq-accordion" precedence="medium">{css}</style>
      <noscript><style>{plainCss}</style></noscript>
      <div className="uv-fqac-in">
        <div className="uv-fqac-side">
          <div><h2>{title}</h2>{intro ? <p>{intro}</p> : null}</div>
          <div className="uv-fqac-search" role="search">
            <Icon d="M17.500 11a6.500 6.500 0 1 1-13 0 6.500 6.500 0 0 1 13 0ZM20 20l-4.400-4.400" />
            <input ref={input} type="search" aria-label={placeholder} placeholder={placeholder} autoComplete="off" spellCheck={false} value={query} onChange={(e) => search(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape" && query) { e.preventDefault(); search(""); } }} />
            {query ? <button type="button" aria-label="Clear search" onClick={clear}>Clear</button> : <kbd aria-hidden="true">/</kbd>}
          </div>
          <div className="uv-fqac-tabs" role="tablist" aria-label="Topics" aria-orientation="vertical" ref={tabs}>
            {topics.map((t, i) => (
              <button key={t.id} type="button" role="tab" id={`${uid}-${t.id}`} aria-controls={`${uid}-${t.id}-panel`} aria-selected={t.id === at} aria-label={`${t.name}, ${count(counts[i])}`} tabIndex={t.id === at ? 0 : -1} onClick={() => setAt(t.id)} onKeyDown={(e) => onTabKey(e, i)}>
                {t.icon ? <Icon d={t.icon} /> : null}<span>{t.name}</span><small>{counts[i]}</small>
              </button>
            ))}
          </div>
          {contact ? <div className="uv-fqac-more"><p>{contact.note}</p><a href={contact.href}>{contact.label}</a></div> : null}
        </div>
        <div>
          {topics.map((t, i) => (
            <section key={t.id} className="uv-fqac-topic" role="tabpanel" id={`${uid}-${t.id}-panel`} aria-labelledby={`${uid}-${t.id}`} hidden={t.id !== at}>
              <div className="uv-fqac-head"><h3>{t.name}</h3><p role={t.id === at ? "status" : undefined}>{searching ? `${counts[i]} of ${count(t.items.length)} match` : t.note}</p></div>
              <div className="uv-fqac-list" hidden={!counts[i]}>
                {t.items.map((item) => (
                  <details key={item.id} id={item.id} className="uv-fqac-item" hidden={!matches(item, words)} open={shown.includes(item.id)} onToggle={(e) => toggle(item.id, e.currentTarget.open)}>
                    <summary><h4><Marked text={item.question} words={words} /></h4><i aria-hidden="true" /></summary>
                    <div className="uv-fqac-answer">
                      {item.answer.map((p, n) => <p key={n}>{p.split(/\[([^\]]+)\]/).map((part, k) => (k % 2 ? <b key={k}><Marked text={part} words={words} /></b> : <Marked key={k} text={part} words={words} />))}</p>)}
                    </div>
                    <div className="uv-fqac-foot">{onVote ? <Vote id={item.id} onVote={onVote} reasons={reasons} /> : null}<CopyLink id={item.id} /></div>
                  </details>
                ))}
              </div>
              {counts[i] ? null : (
                <div className="uv-fqac-miss">
                  <h4>{elsewhere.length ? `Nothing about “${query.trim()}” in ${t.name}` : `We couldn't find an answer for “${query.trim()}”`}</h4>
                  <p>{elsewhere.length ? "It comes up in another topic." : contact?.note ?? "Try a shorter word."}</p>
                  <div>
                    {elsewhere.map((o) => <button key={o.id} type="button" onClick={() => { setAt(o.id); document.getElementById(`${uid}-${o.id}`)?.focus(); }}>Show {counts[topics.indexOf(o)]} in {o.name}</button>)}
                    {elsewhere.length ? null : <>{contact ? <a href={contact.href}>{contact.label}</a> : null}<button type="button" onClick={clear}>Clear search</button></>}
                  </div>
                </div>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/* sample data: an invented clinic. Prices, times and names are made up */
const topics: Topic[] = [
  { id: "visits", name: "Appointments", icon: "M3.500 7.500a2.500 2.500 0 0 1 2.500-2.500h12a2.500 2.500 0 0 1 2.500 2.500v10a2.500 2.500 0 0 1-2.500 2.500H6a2.500 2.500 0 0 1-2.500-2.500zM3.500 10h17M8 3v4M16 3v4", note: "Reviewed by a nurse, 14 October 2026", items: [
    { id: "book-video-visit", question: "How do I book a video visit?", answer: ["Open the app and choose [Book a visit], pick the reason you need care, then a time that suits you. Most visits are available within two hours, from 7am to 11pm every day.", "You'll get a confirmation by email and a text 15 minutes before the visit, with a link straight to the waiting room."] },
    { id: "video-visit-setup", question: "What do I need for a video visit?", answer: ["A phone, tablet or computer with a camera. [Test my setup] on the visit page checks your camera, microphone and connection in about 20 seconds."] },
    { id: "reschedule-cancel", question: "Can I reschedule or cancel?", answer: ["Yes, free of charge up to two hours before the visit, from [Visits › Upcoming]. Later than that there's a $25 fee."] },
    { id: "family-join", question: "Can a family member join my visit?", answer: ["You can invite up to two people from the waiting room by sending them a link."] },
  ] },
  { id: "billing", name: "Billing & insurance", icon: "M3 8a2.500 2.500 0 0 1 2.500-2.500h13A2.500 2.500 0 0 1 21 8v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 16zM3 10h18M7 15h4", note: "Reviewed by our billing lead, 2 October 2026", items: [
    { id: "insurance-accepted", question: "Which insurance plans do you accept?", answer: ["Most major plans. Add your member ID under [Account › Insurance] and we'll confirm your copay before you book."] },
    { id: "charged-after-visit", question: "Why was I charged after my visit?", answer: ["Your plan sometimes settles the claim later. If it pays less than estimated, we charge the difference within 30 days.", "If a charge looks wrong, choose [Ask for a review] next to it."] },
  ] },
  { id: "prescriptions", name: "Prescriptions", icon: "m5.300 13.300 8-8a3.800 3.800 0 0 1 5.400 5.400l-8 8a3.800 3.800 0 0 1-5.400-5.400ZM9.300 9.300l5.400 5.400", note: "Reviewed by a pharmacist, 21 October 2026", items: [
    { id: "request-refill", question: "How do I request a refill?", answer: ["Go to [Medications], choose the prescription and select [Request refill]. A clinician reviews it within one business day."] },
    { id: "change-pharmacy", question: "Can I change my pharmacy?", answer: ["Yes, under [Account › Pharmacy]. Prescriptions already sent stay at the old pharmacy."] },
    { id: "mail-order", question: "Can my medication be delivered?", answer: ["Yes, for medicines you take regularly. We'll send a 90-day supply, free, in two to four business days."] },
  ] },
];

export default function FaqAccordionExample() {
  return (
    <div style={{ maxWidth: 1000, padding: 24, borderRadius: 16, background: "#f6f5f1" }}>
      <Faq
        title="Help with your care" intro="The questions patients ask us most, checked by our clinicians." placeholder="Try “refill” or “copay”" topics={topics}
        onVote={(id, helpful, reason) => console.info(id, helpful, reason)} contact={{ note: "Can't find what you need? A nurse usually replies in about two minutes.", label: "Ask the care team", href: "#care-team" }}
      />
    </div>
  );
}
