"use client";

/**
 * Text scramble. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <h1><TextScramble text="Design at the speed of thought." /></h1>
 *
 * A line decodes from noise, left to right, when it comes into view, when `text` changes and again on hover. The page is
 * served with the finished words and screen readers only ever get those. Use a monospace font, so nothing shifts about.
 */
import { useEffect, useRef, type ComponentProps } from "react";

export type TextScrambleProps = Omit<ComponentProps<"span">, "children"> & {
  text: string;
  /** Milliseconds to wait before the first run. */
  delay?: number;
  /** Scramble again when the pointer arrives. */
  hover?: boolean;
  glyphs?: string;
};

const NOISE = "!<>-_\\/[]{}—=+*^?#ABCDEFX0123456789";

export function TextScramble({ text, delay = 0, hover = true, glyphs = NOISE, className = "", ...rest }: TextScrambleProps) {
  const root = useRef<HTMLSpanElement>(null), line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current, out = line.current;
    if (!el || !out) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), chars = [...text], noise = [...glyphs];
    let raf = 0, timer = 0;

    const run = () => {
      cancelAnimationFrame(raf);
      if (calm.matches || !noise.length) { out.textContent = text; return; }
      /* each letter waits, shows noise for a while, then settles; counted in sixtieths of a second */
      const plan = chars.map((c, i) => ({ c, start: i * 1.2 + Math.random() * 6, end: i * 1.6 + 12 + Math.random() * 14, g: "" }));
      const began = performance.now();
      let last = -1;
      const tick = (now: number) => {
        const frame = Math.floor(Math.max(0, now - began) / (1000 / 60));
        if (frame !== last) {
          last = frame;
          let still = 0;
          out.replaceChildren(...plan.map((p) => {
            if (frame >= p.end || !p.c.trim()) { still += +(frame >= p.end); return p.c; }
            const s = document.createElement("i");
            if (frame < p.start) s.textContent = "·";
            else {
              if (!p.g || Math.random() < 0.28) p.g = noise[Math.floor(Math.random() * noise.length)];
              s.textContent = p.g;
              if (frame > p.end - 4) s.className = "uv-scr-hot";
            }
            return s;
          }));
          if (still === plan.length) { out.textContent = text; return; }
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      view.disconnect();
      timer = window.setTimeout(run, delay);
    });
    view.observe(el);
    const again = (e: PointerEvent) => { if (e.pointerType === "mouse") run(); };
    if (hover) el.addEventListener("pointerenter", again);
    return () => {
      view.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", again);
      out.textContent = text;
    };
  }, [text, delay, hover, glyphs]);

  return (
    <span ref={root} className={`uv-scr ${className}`} {...rest}>
      <style href="uv-text-scramble" precedence="medium">{css}</style>
      <span className="uv-scr-sr">{text}</span>
      <span ref={line} aria-hidden="true">{text}</span>
    </span>
  );
}

const css = `
.uv-scr { position: relative; }
.uv-scr i { font-style: normal; opacity: .3; }
.uv-scr i.uv-scr-hot { opacity: 1; color: var(--uv-accent, #4ade80); }
.uv-scr-sr { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-scr-demo { display: grid; align-content: center; justify-content: center; min-block-size: 420px; box-sizing: border-box; padding: 24px; background: #050505; color: #ededed; font: 500 13px ui-monospace, "SF Mono", Menlo, Consolas, monospace; container-type: inline-size; }
.uv-scr-demo > p { margin: 0 0 20px; color: #4ade80; font-size: 12px; letter-spacing: .3em; text-transform: uppercase; }
.uv-scr-demo > h2 { margin: 0; font: inherit; font-size: clamp(24px, 8cqi, 52px); font-weight: 700; letter-spacing: -.02em; line-height: 1.2; }
.uv-scr-demo > h2 .uv-scr { display: block; inline-size: fit-content; }
.uv-scr-demo > p:last-child { margin: 22px 0 0; color: #8b8b94; font-size: 13px; letter-spacing: 0; text-transform: none; }
.uv-scr-demo > p:last-child::after { content: "_"; color: #4ade80; animation: uv-scr-blink 1s steps(1) infinite; }
@keyframes uv-scr-blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .uv-scr-demo > p:last-child::after { animation: none; } }
`;

export default function TextScrambleExample() {
  return (
    <div className="uv-scr-demo">
      <p>System online</p>
      <h2><TextScramble text="Design at the" delay={200} /> <TextScramble text="speed of thought." delay={550} /></h2>
      <p>Hover a line to decode it again</p>
    </div>
  );
}
