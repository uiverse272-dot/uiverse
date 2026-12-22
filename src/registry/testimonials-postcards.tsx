"use client";

/**
 * Testimonials as a pile of postcards. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PostcardPile title="Mail from the road" cards={[{ text, name, place, art }]} />
 *
 * The top card slides off and goes to the back. The quotes in the example are samples: replace them
 * with things your customers really said.
 */
import { useState, type ReactNode } from "react";

const css = `
.uv-tpst { container-type: inline-size; background: var(--uv-surface, #234e8c); color: var(--uv-ink, #fff6e3); font: 17px/1.5 "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif; overflow: hidden; }
.uv-tpst, .uv-tpst :where(*) { box-sizing: border-box; }
.uv-tpst :where(*) { margin: 0; padding: 0; }
.uv-tpst :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-tpst :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-tpst :where(button, summary, select) { cursor: pointer; }
.uv-tpst :where(a) { color: inherit; text-decoration: none; }
.uv-tpst :where(ul, ol) { list-style: none; }
.uv-tpst :where(fieldset) { min-width: 0; border: 0; }
.uv-tpst :where(svg) { display: block; flex: none; }
.uv-tpst-in { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); align-items: center; gap: 48px 64px; max-width: 1140px; margin: 0 auto; padding: 72px 40px; }
.uv-tpst h2 { font-size: clamp(38px, 5.6cqi, 66px); font-weight: 700; line-height: .98; letter-spacing: -.02em; text-wrap: balance; }
.uv-tpst-in > div > p { max-width: 30ch; margin-top: 16px; }
.uv-tpst-go { display: flex; align-items: center; gap: 10px; margin-top: 28px; }
.uv-tpst-go button { display: grid; place-items: center; width: 52px; height: 52px; border: 2px solid currentColor; border-radius: 50%; transition: background-color .15s, color .15s; }
.uv-tpst-go button:hover { background: #fff6e3; color: #234e8c; }
.uv-tpst-go button:focus-visible { outline: 3px solid #ffcb47; outline-offset: 3px; }
.uv-tpst-go svg { width: 22px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
[dir="rtl"] .uv-tpst-go svg { scale: -1 1; }
.uv-tpst-go span { margin-inline-start: 8px; font-variant-numeric: tabular-nums; }
.uv-tpst-pile { position: relative; display: grid; }
.uv-tpst-card { --_n: min(var(--_at), 3); grid-area: 1 / 1; display: grid; grid-template-columns: 1.15fr 1fr; gap: 0 22px; padding: 20px; border-radius: 6px; background: #fff9ec; color: #2c2a28; box-shadow: 0 12px 28px -12px rgb(8 20 46 / .6); z-index: calc(20 - var(--_at)); transform: translate(calc(var(--_n) * 8px), calc(var(--_n) * -9px)) rotate(calc(var(--_n) * 2.6deg - 1.5deg)); transition: transform .5s cubic-bezier(.3, 1.1, .4, 1); }
.uv-tpst-card[data-off] { animation: uv-tpst-off .56s ease-in-out; }
.uv-tpst-card blockquote { display: grid; align-content: center; padding-inline-end: 22px; border-inline-end: 1.5px solid #d9cfb9; font: 19px/1.45 "Bradley Hand", "Segoe Print", "Marker Felt", cursive; color: #1d3d77; }
.uv-tpst-card figcaption { display: grid; align-content: end; gap: 0; min-width: 0; }
.uv-tpst-card figcaption span { padding: 7px 0 3px; border-bottom: 1.5px solid #cfc4ab; }
.uv-tpst-card figcaption b { font-weight: 600; }
.uv-tpst-stamp { position: relative; justify-self: end; margin-bottom: 26px; padding: 7px; background: radial-gradient(circle at 5px 5px, transparent 2.6px, #fff 3px) -5px -5px / 10px 10px; filter: drop-shadow(0 1px 1px rgb(0 0 0 / .25)); }
.uv-tpst-stamp svg { width: 84px; height: 100px; }
.uv-tpst-stamp::after { content: ""; position: absolute; inset-inline-start: -46px; top: 18px; width: 72px; height: 72px; border: 2.5px solid #2c2a28; border-radius: 50%; opacity: .55; background: repeating-linear-gradient(-8deg, transparent 0 8px, #2c2a28 8px 10px) center / 42px 26px no-repeat; }
@keyframes uv-tpst-off { 45% { transform: translate(72%, -14%) rotate(16deg); z-index: 30; } 46% { z-index: 1; } }
@container (max-width: 860px) { .uv-tpst-in { grid-template-columns: minmax(0, 1fr); padding: 48px 20px; } .uv-tpst-pile { margin-top: 6cqi; } }
@container (max-width: 480px) { .uv-tpst-card { grid-template-columns: minmax(0, 1fr); padding: 16px; } .uv-tpst-card blockquote { min-height: 190px; padding: 0 0 12px; border: 0; } .uv-tpst-card figcaption { grid-template-columns: 1fr auto; align-items: end; } .uv-tpst-stamp { grid-area: 1 / 2 / 3; margin: 0 0 0 16px; } .uv-tpst-stamp svg { width: 60px; height: 72px; } .uv-tpst-stamp::after { display: none; } }
@media (prefers-reduced-motion: reduce) { .uv-tpst * { animation: none !important; transition: none !important; } }
`;

export type Postcard = { text: string; name: string; place: string; art: ReactNode };

export function PostcardPile({ title, intro, cards }: { title: string; intro: string; cards: Postcard[] }) {
  const [top, setTop] = useState(0);
  const [off, setOff] = useState(-1);
  const go = (by: number) => { setOff(by > 0 ? top : -1); setTop((top + by + cards.length) % cards.length); };
  return (
    <section className="uv-tpst">
      <style href="uv-testimonials-postcards" precedence="medium">{css}</style>
      <div className="uv-tpst-in">
        <div>
          <h2>{title}</h2>
          <p>{intro}</p>
          <div className="uv-tpst-go">
            <button type="button" aria-label="Previous card" onClick={() => go(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" aria-label="Next card" onClick={() => go(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
            <span role="status">{top + 1} of {cards.length}</span>
          </div>
        </div>
        <div className="uv-tpst-pile">
          {cards.map((c, i) => {
            const at = (i - top + cards.length) % cards.length;
            return (
              <figure key={c.name} className="uv-tpst-card" data-off={i === off ? "" : undefined} aria-hidden={at > 0} style={{ "--_at": at } as React.CSSProperties}>
                <blockquote>{c.text}</blockquote>
                <figcaption><div className="uv-tpst-stamp" aria-hidden="true">{c.art}</div><span><b>{c.name}</b></span><span>{c.place}</span></figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const Stamp = ({ sky, children }: { sky: string; children: ReactNode }) => <svg viewBox="0 0 84 100"><rect width="84" height="100" fill={sky} />{children}</svg>;

export default function PostcardPileExample() {
  return (
    <PostcardPile
      title="Mail from the road" intro="We plan slow trips by train and boat. Travellers write back."
      cards={[
        { text: "The night boat was the best part. You were right about the top deck, and about the blankets.", name: "Sample guest", place: "Two weeks round the islands", art: <Stamp sky="#f7b538"><circle cx="58" cy="30" r="14" fill="#fff3d0" /><path d="M0 66h84v34H0z" fill="#1c6e8c" /><path d="M16 66h50l-8 14H26zM40 28v36H22zM44 36v28h16z" fill="#fff" /></Stamp> },
        { text: "Our train was late and somebody had already moved the hotel. I didn't have to do a thing.", name: "Another sample", place: "Nine days, four countries", art: <Stamp sky="#8ecae6"><path d="M0 60l24-30 18 22 14-16 28 32v32H0z" fill="#2a6f4e" /><path d="M10 72h64v14H10z" fill="#d1495b" /><path d="M16 75h9v6h-9zM30 75h9v6h-9zM44 75h9v6h-9zM58 75h9v6h-9z" fill="#fff6e3" /><path d="M0 88h84v4H0z" fill="#26313f" /></Stamp> },
        { text: "I asked for somewhere quiet. You sent me to a lighthouse. I have never slept like that.", name: "A third sample", place: "Five days on the coast", art: <Stamp sky="#2b2d64"><path d="M34 34h16l5 48H29z" fill="#fff" /><path d="M32 50h20l1 11H31z" fill="#e4572e" /><path d="M35 24h14v10H35z" fill="#ffd166" /><path d="M35 27L0 14v22zM49 27l35-13v22z" fill="#ffd166" opacity=".55" /><path d="M0 82c28-8 56-8 84 0v18H0z" fill="#17627a" /></Stamp> },
        { text: "We came home with a cheese, a hat and three new friends. Same again next spring, please.", name: "One more sample", place: "A week in the hills", art: <Stamp sky="#ffd7ba"><circle cx="24" cy="26" r="10" fill="#e4572e" /><path d="M0 58c20-22 44-22 84-4v46H0z" fill="#7cae5d" /><path d="M0 76c30-14 60-10 84 0v24H0z" fill="#4c7f3b" /><path d="M50 52h20v16H50zM46 53l14-12 14 12z" fill="#fff" /></Stamp> },
      ]}
    />
  );
}
