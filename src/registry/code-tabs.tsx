"use client";

/**
 * Code block with languages. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CodeTabs label="Language" samples={[{ name: "Python", code: "print(1)", lit: [1] }]} />
 *
 * The language someone picks is remembered, and every CodeTabs on the page follows it. `lit` lights
 * up line numbers and dims the rest. The colouring is a small matcher meant for short samples: pass
 * `highlight` to use a real highlighter.
 */
import { useId, useState, useSyncExternalStore, type ReactNode } from "react";

const css = `
.uv-code, .uv-code * { box-sizing: border-box; }
.uv-code { --_hot: var(--uv-accent, #ffcf5c); --_soft: #8fa1c4; --_line: #24324f; min-width: 0; border-radius: 12px; overflow: hidden; background: #0f1a30; color: #dce6fa; font-size: 14px; line-height: 1.45; }
.uv-code button { margin: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-code :focus-visible { outline: 2px solid var(--_hot); outline-offset: -3px; }
.uv-code-bar { display: flex; align-items: center; padding-inline-end: 6px; border-bottom: 1px solid var(--_line); }
.uv-code-bar > div { display: flex; flex: 1; overflow-x: auto; scrollbar-width: none; }
.uv-code [role="tab"] { position: relative; flex: none; height: 44px; padding: 0 14px; color: var(--_soft); }
.uv-code [role="tab"]::after { content: ""; position: absolute; inset: auto 14px 0; height: 2px; background: var(--_hot); transform: scaleX(0); transition: transform .25s cubic-bezier(.3, .8, .3, 1); }
.uv-code [aria-selected="true"] { color: #fff; }
.uv-code [aria-selected="true"]::after { transform: none; }
.uv-code .uv-code-tool { display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border-radius: 7px; color: var(--_soft); }
.uv-code-tool:hover, .uv-code-tool[aria-pressed="true"] { background: var(--_line); color: #fff; }
.uv-code-tool svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.uv-code pre { margin: 0; padding: 12px 0; overflow-x: auto; background: none; color: inherit; font: 13px/22px "SF Mono", Menlo, Consolas, monospace; tab-size: 2; text-align: left; counter-reset: uv-line; }
.uv-code pre > span { position: relative; display: block; min-width: max-content; min-height: 22px; padding: 0 18px 0 50px; white-space: pre; transition: background .15s, opacity .15s; }
.uv-code pre > span::before { counter-increment: uv-line; content: counter(uv-line); position: absolute; left: 0; width: 34px; text-align: right; color: #5d6f94; }
.uv-code pre[data-wrap] > span { min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
.uv-code pre[data-dim] > span { opacity: .4; }
.uv-code pre > span[data-lit] { opacity: 1; background: color-mix(in srgb, var(--_hot) 12%, transparent); box-shadow: inset 3px 0 var(--_hot); }
.uv-code-k { color: #8db7ff; } .uv-code-s { color: #a5e3a0; } .uv-code-f { color: #ffcf5c; } .uv-code-c { color: #7385aa; } .uv-code-n { color: #ffa98a; }
@media (prefers-reduced-motion: reduce) { .uv-code * { transition: none !important; } }
`;

/* in order: strings, comments, keywords, calls, numbers and flags */
const pattern = /(`[^`]*`?|"[^"]*"|'[^']*')|((?<![:/])\/\/.*|(?<=^|\s)#.*)|\b(const|let|return|await|async|import|from|export|function|def|if|else|for|new|type|func|true|false|null|None)\b|\b([A-Za-z_]\w*(?=\())|(\b\d[\d.]*\b|(?<=\s)-{1,2}[A-Za-z][\w-]*)/g;

export function colour(line: string): ReactNode {
  const out: ReactNode[] = [];
  let from = 0;
  for (const m of line.matchAll(pattern)) {
    const kind = "sckfn"[m.slice(1).findIndex((group) => group !== undefined)];
    out.push(line.slice(from, m.index), <span key={m.index} className={`uv-code-${kind}`}>{m[0]}</span>);
    from = m.index + m[0].length;
  }
  return [...out, line.slice(from)];
}

/* the picked language lives in localStorage; the event tells the other code blocks on this page */
const KEY = "uv-code-lang";
function follow(tell: () => void) {
  addEventListener("storage", tell);
  addEventListener(KEY, tell);
  return () => { removeEventListener("storage", tell); removeEventListener(KEY, tell); };
}
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export type Sample = { name: string; code: string; lit?: number[] };

export function CodeTabs({
  samples, label = "Language", highlight = colour, children,
}: {
  samples: Sample[];
  label?: string;
  highlight?: (line: string) => ReactNode;
  /** drawn under the code, such as a Run button */
  children?: ReactNode;
}) {
  const id = useId();
  const stored = useSyncExternalStore(follow, saved, () => null);
  const [mine, setMine] = useState(samples[0].name); /* used where storage is blocked */
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const at = Math.max(0, samples.findIndex((s) => s.name === (stored ?? mine)));
  const { code, lit = [] } = samples[at];

  function pick(name: string) {
    setMine(name);
    try { localStorage.setItem(KEY, name); } catch {}
    dispatchEvent(new Event(KEY));
  }
  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }
  return (
    <div className="uv-code" dir="ltr">
      <style href="uv-code-tabs" precedence="medium">{css}</style>
      <div className="uv-code-bar">
        <div role="tablist" aria-label={label}>
          {samples.map((s, i) => (
            <button
              key={s.name} id={`${id}-${i}`} type="button" role="tab" aria-selected={i === at} aria-controls={`${id}-code`} tabIndex={i === at ? 0 : -1} onClick={() => pick(s.name)}
              onKeyDown={(e) => {
                const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
                if (!d) return;
                e.preventDefault();
                const n = (i + d + samples.length) % samples.length;
                pick(samples[n].name);
                (e.currentTarget.parentElement!.children[n] as HTMLElement).focus();
              }}
            >
              {s.name}
            </button>
          ))}
        </div>
        <button type="button" className="uv-code-tool" aria-pressed={wrap} aria-label="Wrap long lines" onClick={() => setWrap(!wrap)}><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m2-2-2 2 2 2M4 18h5" /></svg></button>
        <button type="button" className="uv-code-tool" aria-label={copied ? "Copied" : "Copy code"} onClick={copy}>
          <svg viewBox="0 0 24 24"><path d={copied ? "m5 13 4 4 10-11" : "M11 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"} /></svg>
        </button>
      </div>
      <pre id={`${id}-code`} role="tabpanel" aria-labelledby={`${id}-${at}`} tabIndex={0} data-wrap={wrap || undefined} data-dim={lit.length > 0 || undefined}>
        {code.split("\n").map((line, i) => <span key={i} data-lit={lit.includes(i + 1) || undefined}>{highlight(line)}</span>)}
      </pre>
      {children}
    </div>
  );
}

const samples: (Sample & { notes: number[][] })[] = [
  { name: "JavaScript", notes: [[5], [7, 8], [9]], code: 'const res = await fetch(\n  "https://api.pigeon.test/v2/trips",\n  {\n    method: "POST",\n    headers: { Authorization: `Bearer ${key}` },\n    body: JSON.stringify({\n      from: "12 Quay St",\n      to: "4 Hill Rd",\n      size: "small",\n    }),\n  }\n);' },
  { name: "Python", notes: [[5], [7, 8], [9]], code: 'import requests\n\nres = requests.post(\n    "https://api.pigeon.test/v2/trips",\n    headers={"Authorization": f"Bearer {key}"},\n    json={\n        "from": "12 Quay St",\n        "to": "4 Hill Rd",\n        "size": "small",\n    },\n)' },
  { name: "cURL", notes: [[2], [3, 4], [5]], code: 'curl https://api.pigeon.test/v2/trips \\\n  -H "Authorization: Bearer $KEY" \\\n  -d from="12 Quay St" \\\n  -d to="4 Hill Rd" \\\n  -d size="small"' },
];
const notes = [["Your key", "Keep it on the server, never in the page."], ["Two addresses", "Plain text is fine. We look them up."], ["Parcel size", "small, medium or bike-trailer."]];

export default function CodeTabsExample() {
  const [note, setNote] = useState(1);
  const [reply, setReply] = useState("The reply shows up here.");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 20, maxWidth: 800, padding: 20, borderRadius: 16, background: "#dfe6f2", color: "#14203a", font: '14px/1.45 "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <div style={{ flex: "3 1 340px", minWidth: 0 }}>
        <CodeTabs samples={samples.map((s) => ({ ...s, lit: s.notes[note] }))}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", minHeight: 58, padding: "10px 14px", borderTop: "1px solid #24324f" }}>
            <button type="button" style={{ height: 34, padding: "0 16px", borderRadius: 7, background: "#ffcf5c", color: "#14203a", fontWeight: 600 }} onClick={() => { setReply("Sending…"); setTimeout(() => setReply('201 Created { "courier": "Noor" }'), 600); }}>Run</button>
            <code role="status" style={{ color: "#a5e3a0", fontSize: 12.5 }}>{reply}</code>
          </div>
        </CodeTabs>
      </div>
      <div style={{ flex: "1 1 180px" }}>
        <h2 style={{ margin: "0 0 14px", fontSize: 21, fontWeight: 600 }}>Book a courier</h2>
        {notes.map(([a, b], i) => (
          <button key={a} type="button" aria-pressed={i === note} onClick={() => setNote(i === note ? -1 : i)} style={{ display: "block", width: "100%", padding: "10px 14px", border: 0, borderInlineStart: `2px solid ${i === note ? "#14203a" : "#b4c1d9"}`, background: "none", color: "inherit", font: "inherit", textAlign: "start", cursor: "pointer" }}><b style={{ display: "block" }}>{a}</b>{b}</button>
        ))}
      </div>
    </div>
  );
}
