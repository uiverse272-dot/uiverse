"use client";

/**
 * Light switch. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <LightSwitchCta off="It's dark in here." on="Much better." text="…" action={{ label: "Switch to us", href: "/join" }} />
 *
 * Flip the switch and the room lights up. The switch is a checkbox, the room is one SVG, and CSS
 * does the rest. The link works in the dark too.
 */

const css = `
.uv-clsw { container-type: inline-size; display: grid; align-content: end; --_wall: #1b2130; --_dim: .16; background: var(--_wall); color: #eef0f4; font: 18px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; overflow: hidden; transition: background-color .25s, color .25s; }
.uv-clsw, .uv-clsw :where(*) { box-sizing: border-box; }
.uv-clsw :where(*) { margin: 0; padding: 0; }
.uv-clsw :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-clsw :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-clsw :where(button, summary, select) { cursor: pointer; }
.uv-clsw :where(a) { color: inherit; text-decoration: none; }
.uv-clsw :where(ul, ol) { list-style: none; }
.uv-clsw :where(fieldset) { min-width: 0; border: 0; }
.uv-clsw :where(svg) { display: block; flex: none; }
.uv-clsw:has(:checked) { --_wall: var(--uv-surface, #ffcf5c); --_dim: 1; color: var(--uv-ink, #2c1a05); }
.uv-clsw-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); align-items: end; gap: 24px 48px; width: 100%; max-width: 1140px; margin: 0 auto; padding: 56px 32px 0; }
.uv-clsw-say { align-self: center; padding-bottom: 56px; }
.uv-clsw h2 { display: grid; font-size: clamp(42px, 6.4cqi, 76px); font-weight: 700; line-height: 1; letter-spacing: -.035em; text-wrap: balance; }
.uv-clsw h2 span { grid-area: 1 / 1; transition: opacity .2s, visibility .2s; }
.uv-clsw:not(:has(:checked)) h2 span + span, .uv-clsw:has(:checked) h2 span:first-child { visibility: hidden; opacity: 0; }
.uv-clsw-say > p { max-width: 36ch; margin: 18px 0 32px; }
.uv-clsw-act { display: flex; align-items: center; gap: 28px; }
.uv-clsw-act a { padding: 15px 26px; border-radius: 12px; background: #333c50; color: #fff; font-weight: 600; transition: background-color .25s, translate .15s; }
.uv-clsw-act a:hover { translate: 0 -2px; }
.uv-clsw:has(:checked) .uv-clsw-act a { background: var(--uv-accent, #2c1a05); color: var(--uv-on, #ffe9b8); }
.uv-clsw a:focus-visible, .uv-clsw label:has(:focus-visible) { outline: 3px solid currentColor; outline-offset: 4px; }
/* the plate and its rocker */
.uv-clsw label { position: relative; flex: none; display: block; width: 74px; height: 112px; padding: 15px; border-radius: 12px; background: #dfe1e4; box-shadow: 0 2px 5px rgb(0 0 0 / .35), inset 0 0 0 1px #fff; cursor: pointer; }
.uv-clsw label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-clsw label i { display: block; height: 100%; border-radius: 5px; background: linear-gradient(#b9bdc4 0 50%, #f8f9fa 50%); box-shadow: inset 0 0 0 1.5px #9ea3ab, inset 0 8px 8px -4px rgb(0 0 0 / .25); }
.uv-clsw label:has(:checked) i { background: linear-gradient(#fdfdfd 0 50%, #cfd3d9 50%); box-shadow: inset 0 0 0 1.5px #9ea3ab, inset 0 -8px 8px -4px rgb(0 0 0 / .2); }
.uv-clsw-room { width: 100%; height: auto; }
.uv-clsw-room > g { filter: brightness(var(--_dim)) saturate(calc(.4 + var(--_dim) * .6)); transition: filter .25s; }
.uv-clsw-beam { opacity: 0; transition: opacity .25s; }
.uv-clsw:has(:checked) .uv-clsw-beam { opacity: .55; }
.uv-clsw-eyes { opacity: 1; animation: uv-clsw-blink 4s infinite; }
.uv-clsw:has(:checked) .uv-clsw-eyes { opacity: 0; animation: none; }
@keyframes uv-clsw-blink { 0%, 92%, 100% { opacity: 1; } 95% { opacity: 0; } }
@container (max-width: 760px) { .uv-clsw-in { grid-template-columns: minmax(0, 1fr); padding: 48px 20px 0; } .uv-clsw-say { padding-bottom: 16px; } }
@media (prefers-reduced-motion: reduce) { .uv-clsw, .uv-clsw * { transition: none !important; animation: none !important; } }
`;

export function LightSwitchCta({
  off, on, text, action, label = "Room light",
}: {
  /** the headline in the dark, and with the light on */
  off: string;
  on: string;
  text: string;
  action: { label: string; href: string };
  label?: string;
}) {
  return (
    <section className="uv-clsw">
      <style href="uv-cta-light-switch" precedence="medium">{css}</style>
      <div className="uv-clsw-in">
        <div className="uv-clsw-say">
          <h2><span>{off}</span><span>{on}</span></h2>
          <p>{text}</p>
          <div className="uv-clsw-act">
            <label><input type="checkbox" role="switch" aria-label={label} /><i /></label>
            <a href={action.href}>{action.label}</a>
          </div>
        </div>
        <svg className="uv-clsw-room" viewBox="0 0 600 480" aria-hidden="true">
          <path className="uv-clsw-beam" d="M392 128h76l92 292H300z" fill="#fff4cf" />
          <g>
            <path d="M428 0h4v78h-4z" fill="#5b3a17" /><path d="M388 128c0-30 16-52 42-52s42 22 42 52z" fill="#e4572e" />
            <path d="M58 60h150v170H58z" fill="#fff" /><path d="M70 72h126v146H70z" fill="#8fc7dd" /><path d="M70 172c30-26 60-20 126 0v46H70z" fill="#5f9b63" /><path d="M130 72h6v146h-6z" fill="#fff" />
            <path d="M0 420h600v60H0z" fill="#a8622b" />
            <path d="M96 420c-14-60 0-110 30-110s44 50 30 110z" fill="#2f7a5c" /><path d="M126 312c-34-20-58-4-64 24 30 0 50-6 64-24zm0 0c34-20 58-4 64 24-30 0-50-6-64-24zm0 20c-26 0-44 18-42 44 24-6 38-22 42-44zm0 0c26 0 44 18 42 44-24-6-38-22-42-44z" fill="#3f9a6f" /><path d="M94 376h64l-8 48h-48z" fill="#d1495b" />
            <path d="M296 262c0-24 16-38 40-38h96c24 0 40 14 40 38v110H296z" fill="#23647a" /><path d="M270 318c0-18 34-18 34 0v44h160v-44c0-18 34-18 34 0v80H270z" fill="#2f7f99" /><path d="M306 344h156v28H306z" fill="#3b95b1" /><path d="M284 398h12v24h-12zM472 398h12v24h-12z" fill="#5b3a17" />
            <path d="M352 346c-4-26 10-40 30-40s50 10 56 40z" fill="#3a3a44" /><path d="M344 318c0-14 8-22 20-22s20 8 20 22-8 20-20 20-20-6-20-20z" fill="#3a3a44" /><path d="M347 304l2-16 12 9zM381 304l-2-16-12 9z" fill="#3a3a44" /><path d="M432 340c22 4 30-10 22-24" fill="none" stroke="#3a3a44" strokeWidth="9" strokeLinecap="round" /><path d="M354 318c3 3 7 3 9 0m4 0c3 3 7 3 9 0" fill="none" stroke="#f5d9a8" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M518 420v-66h52v66zM508 344h72v12h-72z" fill="#7d4620" /><path d="M528 320h32l-4 24h-24z" fill="#fff" />
          </g>
          <g className="uv-clsw-eyes" style={{ filter: "none" }}><ellipse cx="357" cy="318" rx="4.5" ry="6" fill="#ffe27a" /><ellipse cx="372" cy="318" rx="4.5" ry="6" fill="#ffe27a" /><path d="M356 313h2v10h-2zM371 313h2v10h-2z" fill="#1b2130" /></g>
        </svg>
      </div>
    </section>
  );
}

export default function LightSwitchCtaExample() {
  return (
    <LightSwitchCta
      off="It's dark in here." on="There you are." action={{ label: "Switch to us", href: "#top" }}
      text="Electricity from the wind farm up the road, at one price all day. Changing over takes ten minutes, and the lights stay on while you do it."
    />
  );
}
