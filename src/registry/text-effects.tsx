"use client";

/**
 * Ten text effects. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <TextEffect as="h1" effect="rise" text="Good things take time" />
 *
 * Ten ways for a headline to arrive. It plays when it comes into view, and again when `text` or `effect` changes; give
 * it a new `key` to replay it. Font, size and colour are yours. Everyone else (screen readers, reduced motion, search
 * engines) gets the plain sentence. `--uv-accent` colours the marker and the neon.
 */
import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes } from "react";

export const effects = ["rise", "focus", "bounce", "marker", "slice", "flip", "stretch", "neon", "wash", "swing"] as const;
export type TextEffectName = (typeof effects)[number];

export type TextEffectProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  text: string;
  effect?: TextEffectName;
  as?: ElementType;
};

/** Scripts whose letters join or stack must stay whole. */
const JOINED = /[\u0590-\u109f\u1780-\u17ff]/, RTL = /[\u0590-\u08ff]/;

export function TextEffect({ text, effect = "rise", as: Tag = "span", className = "", ...rest }: TextEffectProps) {
  const root = useRef<HTMLElement>(null);
  const words = text.trim().split(/\s+/).map((w) => (JOINED.test(w) ? [w] : [...w]));
  const before = words.map((_, n) => words.slice(0, n).reduce((sum, w) => sum + w.length, 0));

  /* out of sight: hold it at the start until it scrolls into view */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let held: Animation[] = [];
    const view = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { held.forEach((a) => a.play()); view.disconnect(); }
      else if (!held.length) { held = el.getAnimations({ subtree: true }); held.forEach((a) => { a.pause(); a.currentTime = 0; }); }
    });
    view.observe(el);
    return () => { view.disconnect(); held.forEach((a) => a.play()); };
  }, [text, effect]);

  return (
    <Tag ref={root} className={`uv-tfx ${className}`} {...rest}>
      <style href="uv-text-effects" precedence="medium">{css}</style>
      <span className="uv-tfx-sr">{text}</span>
      <span key={effect + text} className={`uv-tfx-${effect}`} data-text={text} dir={RTL.test(text) ? "rtl" : "ltr"} aria-hidden="true">
        {effect === "wash" ? text : words.map((w, n) => (
          <span key={n}>
            {n > 0 && " "}
            <span className="uv-tfx-w" dir={w.length > 1 ? "ltr" : undefined} style={{ "--_n": n } as CSSProperties}>
              {w.map((c, i) => <span key={i} className="uv-tfx-c" style={{ "--_i": before[n] + i } as CSSProperties}>{c}</span>)}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}

/* every rule rests on the finished look and animates from somewhere else, so with no animation you simply read it */
const css = `
.uv-tfx { position: relative; }
/* letters in boxes lose the text's own direction, so it is set by hand; the alignment stays the page's */
.uv-tfx > span { display: inline-block; max-inline-size: 100%; text-align: -webkit-match-parent; text-align: match-parent; }
.uv-tfx > .uv-tfx-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-tfx-w { display: inline-block; white-space: nowrap; }
.uv-tfx-c { display: inline-block; }
.uv-tfx-rise .uv-tfx-w { overflow: hidden; padding: .12em .05em; margin: -.12em -.05em; }
.uv-tfx-rise .uv-tfx-c { animation: uv-tfx-rise .7s cubic-bezier(.2, .9, .2, 1) calc(var(--_i) * 35ms) backwards; }
@keyframes uv-tfx-rise { from { transform: translateY(120%) rotate(8deg); } }
.uv-tfx-focus .uv-tfx-c { animation: uv-tfx-focus .9s ease-out calc(var(--_i) * 45ms) backwards; }
@keyframes uv-tfx-focus { from { opacity: 0; filter: blur(18px); transform: scale(1.5); } }
.uv-tfx-bounce .uv-tfx-c { transform-origin: 50% 100%; animation: uv-tfx-bounce .9s calc(var(--_i) * 55ms) backwards; }
@keyframes uv-tfx-bounce {
  0% { transform: translateY(-120vh); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }
  45% { transform: none; }
  55% { transform: scale(1.25, .6); animation-timing-function: ease-out; }
  74% { transform: translateY(-.35em) scale(.94, 1.08); animation-timing-function: ease-in; }
  90% { transform: scale(1.08, .9); }
}
.uv-tfx-marker { --_m: var(--uv-accent, #ffe14d); }
.uv-tfx-marker .uv-tfx-w { padding: 0 .12em; margin: 0 -.12em; background: linear-gradient(100deg, transparent .1em, var(--_m) .16em, var(--_m) calc(100% - .16em), transparent calc(100% - .1em)) 0 62% / 100% 58% no-repeat;
  animation: uv-tfx-marker .5s cubic-bezier(.4, 0, .2, 1) calc(var(--_n) * .38s + .2s) backwards; }
.uv-tfx-marker:dir(rtl) .uv-tfx-w { background-position-x: 100%; }
@keyframes uv-tfx-marker { from { background-size: 0 58%; } }
.uv-tfx > .uv-tfx-slice { position: relative; animation: uv-tfx-whole .9s steps(1) backwards; }
@keyframes uv-tfx-whole { from { color: transparent; } }
.uv-tfx-slice::before, .uv-tfx-slice::after { content: attr(data-text); position: absolute; inset: 0; color: var(--_solid); opacity: 0; animation: uv-tfx-slice .9s cubic-bezier(.2, 1, .2, 1) backwards; }
.uv-tfx { --_solid: currentColor; }
.uv-tfx-slice::before { clip-path: polygon(-20% -20%, 120% -20%, 120% 38%, -20% 62%); --_x: -.6em; }
.uv-tfx-slice::after { clip-path: polygon(-20% 62%, 120% 38%, 120% 130%, -20% 130%); --_x: .6em; }
@keyframes uv-tfx-slice { from { transform: translateX(var(--_x)); opacity: 0; } 40% { transform: translateX(calc(var(--_x) * .4)); opacity: 1; } 99.9% { opacity: 1; transform: none; } }
.uv-tfx-flip .uv-tfx-c { transform-origin: 50% 50% -.35em; backface-visibility: hidden; animation: uv-tfx-flip .8s cubic-bezier(.3, 1.4, .5, 1) calc(var(--_i) * 50ms) backwards; }
@keyframes uv-tfx-flip { from { transform: perspective(6em) rotateX(-180deg); } }
.uv-tfx-stretch .uv-tfx-c { transform-origin: 50% 100%; animation: uv-tfx-stretch 1.1s cubic-bezier(.2, 1.3, .3, 1) calc(var(--_i) * 40ms) backwards; }
@keyframes uv-tfx-stretch { from { transform: scaleY(0); } 45% { transform: scaleY(2.1); } }
.uv-tfx-neon { --_g: var(--uv-accent, #ff2b62); }
.uv-tfx-neon .uv-tfx-c { text-shadow: 0 0 .06em #fff, 0 0 .22em color-mix(in srgb, var(--_g) 85%, #fff), 0 0 .6em var(--_g); animation: uv-tfx-neon 1.6s steps(1) calc(var(--_i) * 90ms) backwards; }
@keyframes uv-tfx-neon { 0%, 12%, 18%, 34% { opacity: .1; text-shadow: none; } 8%, 15%, 30%, 38% { opacity: 1; } }
.uv-tfx-wash { background: linear-gradient(100deg, currentColor 40%, #e0532f 47%, #f0b429 52%, transparent 60%) 0 0 / 300% 100%; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; padding: .15em; margin: -.15em;
  animation: uv-tfx-wash 1.8s cubic-bezier(.5, 0, .2, 1) backwards; }
@keyframes uv-tfx-wash { from { background-position: 100% 0; } }
.uv-tfx-swing .uv-tfx-c { transform-origin: 50% -.5em; animation: uv-tfx-swing 1.7s ease-out calc(var(--_i) * 60ms) backwards; }
@keyframes uv-tfx-swing { 0% { transform: rotate(-80deg); opacity: 0; } 25% { transform: rotate(38deg); opacity: 1; } 50% { transform: rotate(-20deg); } 72% { transform: rotate(9deg); } 88% { transform: rotate(-4deg); } }
@media (prefers-reduced-motion: reduce) { .uv-tfx > span, .uv-tfx-w, .uv-tfx-c, .uv-tfx-slice::before, .uv-tfx-slice::after { animation: none !important; } }
.uv-tfx-demo { display: grid; grid-template: minmax(300px, 1fr) auto auto / minmax(0, 1fr); overflow: hidden; background: var(--_b); color: var(--_k); font: 600 15px/1.2 "Avenir Next", "Segoe UI", system-ui, sans-serif; container-type: inline-size; transition: background-color .4s, color .4s; }
.uv-tfx-demo > h2 { align-self: center; box-sizing: border-box; margin: 0; padding: 20px 28px; font: var(--_f); font-size: clamp(32px, var(--_s), 92px); letter-spacing: var(--_l); text-align: center; overflow-wrap: anywhere; }
.uv-tfx-demo > div { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; padding: 0 12px; }
.uv-tfx-demo button { min-block-size: 40px; padding: 0 13px; border: 0; border-radius: 99px; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-tfx-demo button[aria-pressed="true"] { background: var(--_k); color: var(--_b); }
.uv-tfx-demo :focus-visible { outline: 2px solid; outline-offset: 2px; }
.uv-tfx-demo > div + div { gap: 10px; padding: 14px 16px 22px; }
.uv-tfx-demo input { flex: 0 1 320px; min-inline-size: 0; box-sizing: border-box; min-block-size: 44px; padding: 0 2px; border: 0; border-block-end: 2px solid; border-radius: 0; background: none; color: inherit; font: inherit; font-size: 16px; }
.uv-tfx-demo > div + div button { min-block-size: 44px; border: 2px solid; }
@media (prefers-reduced-motion: reduce) { .uv-tfx-demo { transition: none; } }
`;

/* paper, ink, font, letter spacing, size */
const LOOKS: Record<TextEffectName, [string, string, string, string, string]> = {
  rise: ["#f6d6c4", "#7a1230", '600 1em/1.05 "Didot", "Bodoni MT", Georgia, serif', "-.03em", "11cqi"],
  focus: ["#dfe8f5", "#16305c", '700 1em/1.05 "Avenir Next", sans-serif', "-.05em", "10cqi"],
  bounce: ["#ffcc33", "#1e1a10", '400 1em/1 "Cooper Black", "Arial Rounded MT Bold", "Rockwell", serif', "-.02em", "10cqi"],
  marker: ["#fbfaf4", "#1d1d1b", '600 1em/1.2 "Iowan Old Style", Palatino, Georgia, serif', "-.03em", "10cqi"],
  slice: ["#e2402a", "#fff3e2", '900 1em/.95 "Arial Black", "Helvetica Neue", sans-serif', "-.06em", "10cqi"],
  flip: ["#1f4d3c", "#f3ead0", '700 1em/1.05 "Rockwell", "Roboto Slab", serif', "-.02em", "10cqi"],
  stretch: ["#b9a6f2", "#1d1140", '900 1em/1 "Avenir Next Condensed", "Arial Narrow", Impact, sans-serif', "-.01em", "13cqi"],
  neon: ["#180a1c", "#ffe3ea", '400 1em/1.1 "Snell Roundhand", "Brush Script MT", cursive', "0", "12cqi"],
  wash: ["#efe6d2", "#23303a", '400 1em/1.05 "Futura", "Jost", "Century Gothic", sans-serif', "-.05em", "10cqi"],
  swing: ["#8fd0cf", "#0f3438", '700 1em/1.05 "Chalkboard SE", "Comic Sans MS", "Marker Felt", sans-serif', "-.02em", "10cqi"],
};

export default function TextEffectsExample() {
  const [effect, setEffect] = useState<TextEffectName>("rise"), [words, setWords] = useState("Good things take time"), [n, setN] = useState(0);
  const [b, k, f, l, s] = LOOKS[effect];
  return (
    <div className="uv-tfx-demo" style={{ "--_b": b, "--_k": k, "--_f": f, "--_l": l, "--_s": s } as CSSProperties}>
      <TextEffect key={n} as="h2" effect={effect} text={words.trim() || "Say something"} />
      <div role="group" aria-label="Effects">
        {effects.map((e) => <button key={e} type="button" aria-pressed={e === effect} onClick={() => { setEffect(e); setN(n + 1); }}>{e[0].toUpperCase() + e.slice(1)}</button>)}
      </div>
      <div>
        <input aria-label="Your words" value={words} maxLength={34} onChange={(e) => setWords(e.target.value)} />
        <button type="button" onClick={() => setN(n + 1)}>Play again</button>
      </div>
    </div>
  );
}
