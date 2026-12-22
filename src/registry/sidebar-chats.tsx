"use client";

/**
 * Conversation sidebar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ChatSidebar chats={chats} current={id} onOpen={open} onPin={(id, pinned) => save(id, pinned)} onNew={start} />
 *
 * Searches as you type, groups by when, and pins what you come back to. It is a plain list of
 * buttons, so Tab and Enter do what they always do.
 */
import { useState } from "react";

const css = `
.uv-scht { --_a: var(--uv-accent, #f2a65a); display: flex; flex-direction: column; flex: none; width: 288px; max-width: 100%; height: 100%; min-height: 0; background: var(--uv-surface, #1b1a1f); color: var(--uv-ink, #ebe8e2); font: 15px/1.35 "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif; }
.uv-scht, .uv-scht :where(*) { box-sizing: border-box; }
.uv-scht :where(*) { margin: 0; padding: 0; }
.uv-scht :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-scht :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-scht :where(button, summary, select) { cursor: pointer; }
.uv-scht :where(a) { color: inherit; text-decoration: none; }
.uv-scht :where(ul, ol) { list-style: none; }
.uv-scht :where(fieldset) { min-width: 0; border: 0; }
.uv-scht :where(svg) { display: block; flex: none; }
.uv-scht :focus-visible { outline: 2px solid var(--_a); outline-offset: -2px; border-radius: 8px; }
.uv-scht svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.uv-scht-top { display: grid; gap: 10px; padding: 14px; }
.uv-scht-new { display: flex; align-items: center; justify-content: center; gap: 8px; height: 44px; border-radius: 10px; background: var(--_a); color: var(--uv-on, #2a1503); font-weight: 600; transition: filter .15s; }
.uv-scht-new:hover { filter: brightness(1.08); }
.uv-scht-find { position: relative; }
.uv-scht-find svg { position: absolute; inset-block: 0; inset-inline-start: 12px; margin: auto; color: #98949f; }
.uv-scht-find input { width: 100%; height: 42px; padding-inline: 38px 12px; border-radius: 10px; background: #28262d; font-size: 15px; }
.uv-scht-find input::placeholder { color: #a39faa; }
.uv-scht-list { flex: 1; min-height: 0; padding: 0 8px 16px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #3c3943 transparent; }
.uv-scht h2 { padding: 14px 10px 6px; color: #a39faa; font-size: 13px; }
.uv-scht li { position: relative; display: flex; border-radius: 9px; transition: background-color .12s; }
.uv-scht li:hover, .uv-scht li:focus-within { background: #26242b; }
.uv-scht li:has([aria-current]) { background: #322f38; }
.uv-scht-open { flex: 1; min-width: 0; padding: 10px; overflow: hidden; text-align: start; text-overflow: ellipsis; white-space: nowrap; }
.uv-scht-pin { display: grid; place-items: center; width: 38px; flex: none; color: #a39faa; opacity: 0; }
.uv-scht li:hover .uv-scht-pin, .uv-scht-pin:focus-visible, .uv-scht-pin[aria-pressed="true"] { opacity: 1; }
.uv-scht-pin:hover { color: #fff; }
.uv-scht-pin[aria-pressed="true"] { color: var(--_a); }
.uv-scht-pin[aria-pressed="true"] svg { fill: currentColor; }
.uv-scht-none { padding: 28px 16px; color: #a39faa; text-align: center; overflow-wrap: anywhere; }
@media (hover: none) { .uv-scht-pin { opacity: .7; } }
@media (prefers-reduced-motion: reduce) { .uv-scht * { transition: none !important; } }
`;

export type Chat = { id: string; title: string; when: string; pinned?: boolean };

const PIN = "M9 4h6l-1 6 3 3H7l3-3zM12 13v7";

export function ChatSidebar({
  chats, current, onOpen, onPin, onNew,
}: {
  /** newest first; `when` is the heading each one goes under */
  chats: Chat[];
  current?: string;
  onOpen: (id: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onNew: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const found = chats.filter((c) => c.title.toLowerCase().includes(q));
  const group = (c: Chat) => (c.pinned ? "Pinned" : c.when);
  const titles = [...new Set(["Pinned", ...chats.map((c) => c.when)])];
  return (
    <aside className="uv-scht" aria-label="Conversations">
      <style href="uv-sidebar-chats" precedence="medium">{css}</style>
      <div className="uv-scht-top">
        <button type="button" className="uv-scht-new" onClick={onNew}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>New conversation</button>
        <div className="uv-scht-find">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l4 4" /></svg>
          <input type="search" placeholder="Search" aria-label="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="uv-scht-list">
        {titles.map((title) => {
          const items = found.filter((c) => group(c) === title);
          return items.length ? (
            <section key={title}>
              <h2>{title}</h2>
              <ul>
                {items.map((c) => (
                  <li key={c.id}>
                    <button type="button" className="uv-scht-open" aria-current={c.id === current || undefined} onClick={() => onOpen(c.id)}>{c.title}</button>
                    <button type="button" className="uv-scht-pin" aria-label={`Pin ${c.title}`} aria-pressed={!!c.pinned} onClick={() => onPin(c.id, !c.pinned)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={PIN} /></svg></button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null;
        })}
        <p className="uv-scht-none" role="status" hidden={found.length > 0}>{found.length ? "" : `Nothing about “${query.trim()}” yet.`}</p>
      </div>
    </aside>
  );
}

const START: Chat[] = [
  { id: "a", title: "Knitting pattern for a stubborn cat", when: "Today" },
  { id: "b", title: "Why does my sourdough smell of pears", when: "Today" },
  { id: "c", title: "Letter to the landlord about the boiler", when: "Today", pinned: true },
  { id: "d", title: "Three days in Tbilisi with a toddler", when: "Yesterday" },
  { id: "e", title: "Explain tides to a seven year old", when: "Yesterday" },
  { id: "f", title: "Wedding toast, but shorter", when: "Last week" },
  { id: "g", title: "Is this mushroom a chanterelle", when: "Last week" },
  { id: "h", title: "Budget for a second-hand van", when: "Last week" },
];

export default function ChatSidebarExample() {
  const [chats, setChats] = useState(START);
  const [current, setCurrent] = useState("b");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", height: "100vh", minHeight: 480, overflow: "hidden", background: "#131216", color: "#ebe8e2", font: '16px/1.5 "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif' }}>
      <ChatSidebar
        chats={chats} current={current} onOpen={setCurrent} onNew={() => setCurrent("")}
        onPin={(id, pinned) => setChats(chats.map((c) => (c.id === id ? { ...c, pinned } : c)))}
      />
      <main style={{ flex: "1 1 280px", display: "grid", placeItems: "center", padding: 32, textAlign: "center" }}>
        <h1 style={{ maxWidth: "16ch", margin: 0, fontSize: 30, fontWeight: 600, lineHeight: 1.2, letterSpacing: "-.02em" }}>{chats.find((c) => c.id === current)?.title ?? "What's on your mind?"}</h1>
      </main>
    </div>
  );
}
