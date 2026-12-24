"use client";

import { useState, type FormEvent } from "react";
import { useKept } from "../_site/kept";

const faq = [
  { q: "How do I book holiday?", a: "Open your week, hold a day, choose holiday. Your manager gets one message and you get one back." },
  { q: "What if someone has no smartphone?", a: "They get a text message with their shifts, and can reply YES or NO to a swap." },
  { q: "Can I use it for two cafés?", a: "Yes. One person can work in both, and the hours add up in one place." },
  { q: "How do I bring my old rota?", a: "Send a photo of it. Agnes types it in, usually the same day." },
  { q: "Who can see what people earn?", a: "Only the people you choose. Staff see their own pay and nobody else's." },
  { q: "How do I leave?", a: "Settings, then Leave. You get every shift and hour in one file, and we delete the rest after 30 days." },
];

export function Help() {
  const [words, setWords] = useKept("words", ""),
    [sent, setSent] = useState("");
  const find = words.trim().toLowerCase(),
    found = faq.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(find));
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const message = new FormData(e.currentTarget);
    /* send `message` to your own address here */
    setSent(`Got it. We'll write to ${message.get("email")} within the hour.`);
  };
  return (
    <section>
      <div className="rota-w rota-pg">
        <h1>Ask us anything</h1>
        <div className="rota-helps">
          <div className="rota-panel">
            <input
              className="rota-find"
              type="search"
              placeholder="Try holiday, or phone"
              aria-label="Search the answers"
              value={words}
              onChange={(e) => setWords(e.target.value)}
            />
            <div style={{ marginTop: 22 }}>
              {/* one or two answers left: open them */}
              {found.map((f) => (
                <details key={f.q} open={find !== "" && found.length < 3}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
              {found.length ? null : <p>Nothing for that yet. Write to us on this page and we&apos;ll answer, then add it here.</p>}
            </div>
          </div>
          <form className="rota-panel" onSubmit={send}>
            <h2 style={{ fontSize: 28 }}>Or write to a person</h2>
            <p style={{ marginTop: 10, color: "var(--soft)" }}>We answer in about an hour, faster on Fridays, when rotas fall apart.</p>
            <label>
              Your email
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label>
              What&apos;s the matter?
              <textarea name="words" rows={4} required />
            </label>
            <button className="rota-btn" style={{ marginTop: 20 }}>
              Send
            </button>
            <p role="status" style={{ marginTop: 14 }}>
              {sent}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
