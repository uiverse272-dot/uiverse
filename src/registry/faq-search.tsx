"use client";

/**
 * Searchable FAQ. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FaqSearch title="Questions about hiring a bike" items={items} contact={{ label: "Ask us", href: "/contact" }} />
 *
 * Looks through questions and answers as you type, marks what matched, and counts it out loud for
 * screen readers. Answers are native details elements.
 */
import { useState } from "react";

const css = `
.uv-fqse { container-type: inline-size; --_a: var(--uv-accent, #d6431f); background: var(--uv-surface, #fff4e4); color: var(--uv-ink, #2a1b14); font: 17px/1.55 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; }
.uv-fqse, .uv-fqse :where(*) { box-sizing: border-box; }
.uv-fqse :where(*) { margin: 0; padding: 0; }
.uv-fqse :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-fqse :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-fqse :where(button, summary, select) { cursor: pointer; }
.uv-fqse :where(a) { color: inherit; text-decoration: none; }
.uv-fqse :where(ul, ol) { list-style: none; }
.uv-fqse :where(fieldset) { min-width: 0; border: 0; }
.uv-fqse :where(svg) { display: block; flex: none; }
.uv-fqse :focus-visible { outline: 3px solid var(--_a); outline-offset: 2px; }
.uv-fqse-in { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); gap: 32px 72px; max-width: 1120px; margin: 0 auto; padding: 72px 32px; }
.uv-fqse h2 { font-size: clamp(32px, 4.6cqi, 52px); font-weight: 700; line-height: 1.05; letter-spacing: -.03em; text-wrap: balance; }
.uv-fqse-side { align-self: start; position: sticky; top: 24px; }
.uv-fqse-find { position: relative; margin: 28px 0 16px; }
.uv-fqse-find svg { position: absolute; inset-block: 0; inset-inline-start: 16px; width: 22px; margin: auto; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.uv-fqse-find input { width: 100%; height: 56px; padding-inline: 50px 16px; border: 2px solid currentColor; border-radius: 14px; background: #fff; font-size: 17px; }
.uv-fqse-find input::placeholder { color: #7d6a5e; }
.uv-fqse-topics { display: flex; flex-wrap: wrap; gap: 8px; }
.uv-fqse-topics button { padding: 7px 14px; border: 2px solid currentColor; border-radius: 99px; font-size: 15px; font-weight: 600; transition: background-color .15s, color .15s; }
.uv-fqse-topics button:hover { background: #ffe2bd; }
.uv-fqse-topics [aria-pressed="true"], .uv-fqse-topics [aria-pressed="true"]:hover { background: var(--uv-ink, #2a1b14); border-color: var(--uv-ink, #2a1b14); color: #fff4e4; }
.uv-fqse-count { min-height: 26px; margin-bottom: 8px; font-size: 15px; color: #6b574b; }
.uv-fqse details { border-top: 2px solid currentColor; }
.uv-fqse summary { display: flex; justify-content: space-between; gap: 20px; padding: 18px 0; font-size: 19px; font-weight: 600; line-height: 1.35; list-style: none; }
.uv-fqse summary::-webkit-details-marker { display: none; }
.uv-fqse summary:hover { color: var(--_a); }
.uv-fqse summary::after { content: ""; flex: none; width: 14px; height: 14px; margin-top: 6px; background: linear-gradient(currentColor, currentColor) center / 100% 2.5px no-repeat, linear-gradient(currentColor, currentColor) center / 2.5px 100% no-repeat; transition: rotate .2s; }
.uv-fqse [open] > summary::after { rotate: 45deg; }
.uv-fqse details p { max-width: 58ch; padding-bottom: 22px; }
.uv-fqse mark { border-radius: 3px; background: #ffce6b; color: inherit; }
.uv-fqse-none { padding: 28px 0; border-top: 2px solid currentColor; font-size: 19px; }
.uv-fqse-none a { color: var(--_a); font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
@container (max-width: 800px) { .uv-fqse-in { grid-template-columns: minmax(0, 1fr); padding: 48px 20px; } .uv-fqse-side { position: static; } }
@media (prefers-reduced-motion: reduce) { .uv-fqse *, .uv-fqse *::after { transition: none !important; } }
`;

export type FaqItem = { question: string; answer: string; topic: string };

/** the text with every match of `q` wrapped in <mark> */
function Marked({ text, q }: { text: string; q: string }) {
  if (!q) return text;
  const out = [], low = text.toLowerCase();
  let from = 0;
  for (let i = low.indexOf(q); i >= 0; i = low.indexOf(q, from)) {
    out.push(text.slice(from, i), <mark key={i}>{text.slice(i, i + q.length)}</mark>);
    from = i + q.length;
  }
  return <>{out}{text.slice(from)}</>;
}

export function FaqSearch({ title, items, contact }: { title: string; items: FaqItem[]; contact: { label: string; href: string } }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const q = query.trim().toLowerCase();
  const found = items.filter((x) => (!topic || x.topic === topic) && `${x.question} ${x.answer}`.toLowerCase().includes(q));
  return (
    <section className="uv-fqse">
      <style href="uv-faq-search" precedence="medium">{css}</style>
      <div className="uv-fqse-in">
        <div className="uv-fqse-side">
          <h2>{title}</h2>
          <div className="uv-fqse-find">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5" /></svg>
            <input type="search" aria-label="Search the questions" placeholder="Try “rain”" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="uv-fqse-topics" role="group" aria-label="Topic">
            {["", ...new Set(items.map((x) => x.topic))].map((t) => <button type="button" key={t} aria-pressed={t === topic} onClick={() => setTopic(t)}>{t || "All"}</button>)}
          </div>
        </div>
        <div>
          <p className="uv-fqse-count" role="status">{found.length} {found.length === 1 ? "answer" : "answers"}</p>
          {found.map((x) => (
            <details key={x.question}>
              <summary><span><Marked text={x.question} q={q} /></span></summary>
              <p><Marked text={x.answer} q={q} /></p>
            </details>
          ))}
          {found.length ? null : <p className="uv-fqse-none">We haven&rsquo;t answered that one yet. <a href={contact.href}>{contact.label}</a></p>}
        </div>
      </div>
    </section>
  );
}

const ITEMS: FaqItem[] = [
  { topic: "Booking", question: "Do I need to book ahead?", answer: "On weekdays, no. From Friday to Sunday we usually run out of small frames by eleven, so book those the day before." },
  { topic: "Booking", question: "Can I cancel?", answer: "Yes, for free, until eight in the evening the day before. After that we keep half." },
  { topic: "Booking", question: "What if it rains?", answer: "Ride anyway: every bike has mudguards and we lend you a cape. If there's a weather warning we move your booking to another day at no charge." },
  { topic: "The bikes", question: "How tall do I have to be?", answer: "Our smallest adult frame fits from 1.48 m. Children's bikes start at four years old." },
  { topic: "The bikes", question: "Are helmets included?", answer: "Helmets, a lock and a pump come with every bike. Child seats are 6 a day." },
  { topic: "On the road", question: "I have a puncture. What now?", answer: "There's a tube and levers under the saddle. If you'd rather not, call us and we'll drive out with another bike, anywhere inside the ring road." },
  { topic: "On the road", question: "Can I take the bike on a train?", answer: "Yes, outside rush hour. Buy the bike a ticket at the machine and use the last carriage." },
];

export default function FaqSearchExample() {
  return <FaqSearch title="Before you ride off" items={ITEMS} contact={{ label: "Ask us and we'll reply today", href: "#top" }} />;
}
