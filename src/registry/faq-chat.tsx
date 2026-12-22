"use client";

/**
 * FAQ as a chat. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FaqChat title="Ask Biscuit" hello="Hi! What's wrong?" items={[{ question: "…", answer: "…" }]} />
 *
 * Tap a question and the answer comes back as a message. There's no bot behind it: every answer is
 * one you wrote. Answers are announced to screen readers as they arrive.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

const css = `
.uv-fqch { container-type: inline-size; --_a: var(--uv-accent, #0b4f4a); background: var(--uv-surface, #bfe3d6); color: var(--uv-ink, #0c2b29); font: 16.5px/1.5 "Avenir Next Rounded", "Arial Rounded MT Bold", "Nunito", "Avenir Next", system-ui, sans-serif; }
.uv-fqch, .uv-fqch :where(*) { box-sizing: border-box; }
.uv-fqch :where(*) { margin: 0; padding: 0; }
.uv-fqch :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-fqch :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-fqch :where(button, summary, select) { cursor: pointer; }
.uv-fqch :where(a) { color: inherit; text-decoration: none; }
.uv-fqch :where(ul, ol) { list-style: none; }
.uv-fqch :where(fieldset) { min-width: 0; border: 0; }
.uv-fqch :where(svg) { display: block; flex: none; }
.uv-fqch :focus-visible { outline: 3px solid var(--_a); outline-offset: 2px; }
.uv-fqch-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: end; gap: 0 48px; max-width: 1080px; margin: 0 auto; padding: 56px 32px 0; }
.uv-fqch-intro { display: grid; align-content: space-between; align-self: stretch; gap: 24px; }
.uv-fqch h2 { font-size: clamp(38px, 6cqi, 68px); font-weight: 700; line-height: 1; letter-spacing: -.02em; }
.uv-fqch-intro p { max-width: 34ch; margin-top: 14px; }
.uv-fqch-pet { width: min(100%, 360px); height: auto; }
.uv-fqch-phone { display: flex; flex-direction: column; height: 560px; border-radius: 28px 28px 0 0; background: #fff; overflow: hidden; }
.uv-fqch-log { flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 24px 20px; overflow-y: auto; }
.uv-fqch-log p { max-width: 85%; padding: 11px 16px; border-radius: 20px; animation: uv-fqch-in .3s cubic-bezier(.3, 1.4, .5, 1); }
.uv-fqch-log p[data-from="us"] { align-self: start; border-end-start-radius: 5px; background: #e8f3ee; }
.uv-fqch-log p[data-from="you"] { align-self: end; border-end-end-radius: 5px; background: var(--_a); color: #fff; }
.uv-fqch-dots { display: flex; gap: 5px; align-self: start; padding: 17px 16px; border-radius: 20px 20px 20px 5px; background: #e8f3ee; }
.uv-fqch-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--_a); animation: uv-fqch-dot 1s infinite; }
.uv-fqch-dots i:nth-child(2) { animation-delay: .15s; }
.uv-fqch-dots i:nth-child(3) { animation-delay: .3s; }
.uv-fqch-ask { padding: 14px 20px 20px; border-top: 2px solid #e8f3ee; }
.uv-fqch-ask h3 { margin-bottom: 10px; font-size: 15px; }
.uv-fqch-ask div { display: flex; flex-wrap: wrap; gap: 8px; }
.uv-fqch-ask button { padding: 8px 14px; border: 2px solid var(--_a); border-radius: 20px; color: var(--_a); font-size: 15px; line-height: 1.3; text-align: start; transition: background-color .15s, color .15s; }
.uv-fqch-ask button:hover:not(:disabled) { background: var(--_a); color: #fff; }
.uv-fqch-ask button:disabled { opacity: .45; cursor: default; }
.uv-fqch-tail { transform-origin: 262px 250px; animation: uv-fqch-wag 1.1s ease-in-out infinite alternate; }
@keyframes uv-fqch-in { from { opacity: 0; transform: translateY(10px) scale(.96); } }
@keyframes uv-fqch-dot { 40% { transform: translateY(-4px); } 80% { transform: none; } }
@keyframes uv-fqch-wag { from { transform: rotate(-9deg); } to { transform: rotate(12deg); } }
@container (max-width: 760px) { .uv-fqch-in { grid-template-columns: minmax(0, 1fr); padding: 40px 16px 0; } .uv-fqch-pet { width: 200px; margin: 0 auto -6px; } }
@media (prefers-reduced-motion: reduce) { .uv-fqch * { animation: none !important; transition: none !important; } }
`;

export function FaqChat({
  title, intro, hello, items, picture, wait = 700,
}: {
  title: string;
  intro: string;
  /** the first message */
  hello: string;
  items: { question: string; answer: string }[];
  picture?: ReactNode;
  /** how long the answer "types", in milliseconds */
  wait?: number;
}) {
  const [asked, setAsked] = useState<number[]>([]);
  const [typing, setTyping] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => setTyping(false), wait);
    return () => clearTimeout(id);
  }, [typing, wait]);
  useEffect(() => { log.current!.scrollTop = log.current!.scrollHeight; }, [asked, typing]);
  return (
    <section className="uv-fqch">
      <style href="uv-faq-chat" precedence="medium">{css}</style>
      <div className="uv-fqch-in">
        <div className="uv-fqch-intro"><div><h2>{title}</h2><p>{intro}</p></div>{picture}</div>
        <div className="uv-fqch-phone">
          <div className="uv-fqch-log" role="log" aria-label="Answers" tabIndex={0} ref={log}>
            <p data-from="us">{hello}</p>
            {asked.map((i, n) => (
              <div key={i} style={{ display: "contents" }}>
                <p data-from="you">{items[i].question}</p>
                {typing && n === asked.length - 1 ? <div className="uv-fqch-dots" aria-hidden="true"><i /><i /><i /></div> : <p data-from="us">{items[i].answer}</p>}
              </div>
            ))}
          </div>
          <div className="uv-fqch-ask">
            <h3>Pick a question</h3>
            <div>
              {items.map((x, i) => (
                <button type="button" key={x.question} disabled={asked.includes(i)} onClick={() => { if (typing) return; setAsked([...asked, i]); setTyping(true); }}>{x.question}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* a dog, sitting */
const Dog = () => (
  <svg className="uv-fqch-pet" viewBox="0 0 340 300" aria-hidden="true">
    <path className="uv-fqch-tail" d="M262 262c44-6 62-40 54-74-2-9-15-8-15 1 1 24-10 40-42 44z" fill="#b8692f" />
    <path d="M92 300c-6-70 18-128 74-128s104 52 104 128z" fill="#d98a48" />
    <path d="M128 300c-4-46 8-84 38-84s42 38 38 84z" fill="#fbe6cb" />
    <path d="M78 96c0-46 38-74 86-74s86 28 86 74c0 54-34 92-86 92S78 150 78 96z" fill="#d98a48" />
    <path d="M92 48C58 40 34 74 40 128c3 22 28 24 36 4 8-22 12-52 34-70zM236 48c34-8 58 26 52 80-3 22-28 24-36 4-8-22-12-52-34-70z" fill="#8c4a1c" />
    <path d="M118 128c0-22 20-34 46-34s46 12 46 34c0 32-20 52-46 52s-46-20-46-52z" fill="#fbe6cb" />
    <path d="M144 112c0-8 9-12 20-12s20 4 20 12c0 10-10 18-20 18s-20-8-20-18z" fill="#2a1710" />
    <path d="M164 130v14m0 0c-4 10-18 12-24 4m24-4c4 10 18 12 24 4" fill="none" stroke="#2a1710" strokeWidth="4" strokeLinecap="round" />
    <path d="M155 152h18v16c0 12-18 12-18 0z" fill="#ef6f6c" />
    <circle cx="124" cy="88" r="8" fill="#2a1710" /><circle cx="204" cy="88" r="8" fill="#2a1710" />
    <path d="M112 186c30 18 74 18 104 0l4 16c-34 20-78 20-112 0z" fill="#0b4f4a" /><circle cx="164" cy="214" r="13" fill="#f6c445" />
  </svg>
);

export default function FaqChatExample() {
  return (
    <FaqChat
      title="Ask Biscuit" intro="The questions owners bring to our clinic most, answered by the vets Biscuit works for."
      hello="Hello! What would you like to know?" picture={<Dog />}
      items={[
        { question: "How often should we visit?", answer: "Once a year for a check-up and vaccinations. From eight years old, twice, because small problems move faster then." },
        { question: "My dog ate chocolate", answer: "Call us now, whatever the time. Tell us how much, what kind, and how heavy your dog is. Don't try to make them sick at home." },
        { question: "Do you see cats?", answer: "Yes, and rabbits. Cats have their own waiting room, on the quiet side, with no dogs in sight. Not even me." },
        { question: "What does a visit cost?", answer: "A check-up is a fixed price, on our prices page. Anything more, we write down and agree with you first." },
      ]}
    />
  );
}
