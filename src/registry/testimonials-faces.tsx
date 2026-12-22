"use client";

/**
 * One quote at a time, picked by face. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <FaceQuotes quotes={[{ text, name, role, face }]} />
 *
 * The faces are radio buttons, so arrow keys work, and CSS alone shows the right quote. The quotes
 * in the example are samples: replace them with things your customers really said.
 */
import { useId, type ReactNode } from "react";

const css = `
.uv-tfac { container-type: inline-size; background: var(--uv-surface, #f4c9c3); color: var(--uv-ink, #3a0f1d); font: 17px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; }
.uv-tfac, .uv-tfac :where(*) { box-sizing: border-box; }
.uv-tfac :where(*) { margin: 0; padding: 0; }
.uv-tfac :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-tfac :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-tfac :where(button, summary, select) { cursor: pointer; }
.uv-tfac :where(a) { color: inherit; text-decoration: none; }
.uv-tfac :where(ul, ol) { list-style: none; }
.uv-tfac :where(fieldset) { min-width: 0; border: 0; }
.uv-tfac :where(svg) { display: block; flex: none; }
.uv-tfac-in { max-width: 1080px; margin: 0 auto; padding: 72px 32px 0; }
.uv-tfac h2 { font-size: 18px; font-weight: 600; }
.uv-tfac-say { display: grid; margin: 20px 0 48px; }
.uv-tfac-say figure { grid-area: 1 / 1; display: flex; flex-direction: column; justify-content: space-between; gap: 24px; visibility: hidden; opacity: 0; translate: 0 12px; transition: opacity .3s, translate .4s cubic-bezier(.3, .8, .3, 1), visibility 0s .3s; }
.uv-tfac blockquote { max-width: 22ch; font: 400 clamp(32px, 6cqi, 68px)/1.06 "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; letter-spacing: -.025em; text-wrap: pretty; }
.uv-tfac figcaption b { font-weight: 700; }
.uv-tfac fieldset { display: flex; align-items: end; gap: clamp(6px, 2cqi, 20px); min-width: 0; }
.uv-tfac legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-tfac label { position: relative; flex: 1 1 0; max-width: 190px; height: 128px; border-radius: 99px 99px 0 0; background: #e9a59f; overflow: hidden; cursor: pointer; transition: height .35s cubic-bezier(.3, 1.3, .5, 1), background-color .25s; }
.uv-tfac label:hover { height: 142px; }
.uv-tfac label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-tfac label svg { position: absolute; inset: 14px 0 auto; width: 100%; height: 170px; pointer-events: none; }
.uv-tfac label:has(:checked) { height: 180px; background: var(--uv-accent, #ffcf56); }
.uv-tfac label:has(:focus-visible) { outline: 3px solid currentColor; outline-offset: 3px; }
${[1, 2, 3, 4, 5].map((n) => `.uv-tfac:has(label:nth-of-type(${n}) :checked) figure:nth-child(${n})`).join(", ")} { visibility: visible; opacity: 1; translate: 0 0; transition-delay: .12s, .12s, 0s; }
@container (max-width: 600px) { .uv-tfac-in { padding: 48px 20px 0; } .uv-tfac label { height: 92px; } .uv-tfac label:hover { height: 98px; } .uv-tfac label:has(:checked) { height: 122px; } .uv-tfac label svg { height: 120px; inset-block-start: 8px; } }
@media (prefers-reduced-motion: reduce) { .uv-tfac * { transition: none !important; } }
`;

export type FaceQuote = { text: string; name: string; role: string; face: ReactNode };

/** Up to five quotes. */
export function FaceQuotes({ title, quotes }: { title: string; quotes: FaceQuote[] }) {
  const name = useId();
  return (
    <section className="uv-tfac">
      <style href="uv-testimonials-faces" precedence="medium">{css}</style>
      <div className="uv-tfac-in">
        <h2>{title}</h2>
        <div className="uv-tfac-say" aria-live="polite">
          {quotes.map((q) => <figure key={q.name}><blockquote>{q.text}</blockquote><figcaption><b>{q.name}</b>, {q.role}</figcaption></figure>)}
        </div>
        <fieldset>
          <legend>Whose words</legend>
          {quotes.map((q, i) => <label key={q.name}><input type="radio" name={name} defaultChecked={i === 0} aria-label={q.name} />{q.face}</label>)}
        </fieldset>
      </div>
    </section>
  );
}

/* a head and shoulders; `hair` is drawn behind, `top` in front */
const Face = ({ skin, shirt, back, top, extra }: { skin: string; shirt: string; back?: ReactNode; top: ReactNode; extra?: ReactNode }) => (
  <svg viewBox="0 0 120 130" aria-hidden="true">
    {back}
    <path d="M8 134c0-34 22-48 52-48s52 14 52 48z" fill={shirt} />
    <path d="M48 66h24v24c0 12-24 12-24 0z" fill={skin} /><path d="M48 80c8 7 16 7 24 0v-8H48z" opacity=".14" />
    <path d="M34 46c0-20 10-32 26-32s26 12 26 32-10 34-26 34-26-14-26-34z" fill={skin} />
    {top}
    <circle cx="50" cy="48" r="2.8" fill="#2a1410" /><circle cx="70" cy="48" r="2.8" fill="#2a1410" />
    <path d="M60 50v7h-4M52 64c5 5 11 5 16 0" fill="none" stroke="#2a1410" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    {extra}
  </svg>
);

export default function FaceQuotesExample() {
  return (
    <FaceQuotes
      title="What people say after a term with us"
      quotes={[
        { text: "I can order bread now, and argue about it.", name: "First sample", role: "learning Portuguese", face: <Face skin="#c98a5e" shirt="#2b5d8c" back={<path d="M26 50c0-30 14-44 34-44s34 14 34 44v44H26z" fill="#2a1410" />} top={<path d="M34 44c4-14 16-16 26-22 10 6 22 8 26 22 2-24-8-34-26-34S32 20 34 44z" fill="#2a1410" />} /> },
        { text: "My grandmother cried. Good crying. Then she corrected my grammar.", name: "Second sample", role: "learning Arabic", face: <Face skin="#f0c4a0" shirt="#7b2d43" top={<path d="M32 42c-4-26 10-36 30-36s30 14 26 34c-6-2-10-8-12-14-10 8-28 8-38 4-2 4-4 8-6 12z" fill="#b5471f" />} extra={<g fill="none" stroke="#2a1410" strokeWidth="2"><circle cx="50" cy="48" r="8" /><circle cx="70" cy="48" r="8" /><path d="M58 47h4" /></g>} /> },
        { text: "Three years of apps. Then six people, one table, and I finally spoke.", name: "Third sample", role: "learning Greek", face: <Face skin="#7a4a2e" shirt="#e07a3f" back={<circle cx="60" cy="36" r="36" fill="#1c0f0b" />} top={<path d="M34 42c4-14 14-18 26-18s22 4 26 18c0-20-8-30-26-30s-26 10-26 30z" fill="#1c0f0b" />} /> },
        { text: "They made me tell a joke in week two. Nobody laughed. I came back.", name: "Fourth sample", role: "learning Finnish", face: <Face skin="#e3a880" shirt="#3f6b4f" top={<path d="M34 40c0-18 8-28 26-28s26 10 26 28l-4-8c-14-4-30-4-44 0z" fill="#8d8a86" />} extra={<path d="M36 56c2 22 12 28 24 28s22-6 24-28c-4 6-10 6-14 4-6-3-14-3-20 0-4 2-10 2-14-4zM52 65c5-3 11-3 16 0-3 6-13 6-16 0z" fill="#8d8a86" fillRule="evenodd" />} /> },
        { text: "I moved for work and stayed for the Thursday class.", name: "Fifth sample", role: "learning Dutch", face: <Face skin="#d99b72" shirt="#f3ead8" back={<path d="M24 40c0-26 16-36 36-36s36 10 36 36c0 30 6 44 10 56H14c4-12 10-26 10-56z" fill="#3b6a78" />} top={<path d="M32 50c0-24 10-36 28-36s28 12 28 36c-4-14-12-22-28-22s-24 8-28 22z" fill="#4d8291" />} /> },
      ]}
    />
  );
}
