"use client";

/**
 * Tear-off ticket. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <TicketCta title="Build a boat in a weekend" facts={facts} action="Save my place" done="See you Saturday." onClaim={claim} />
 *
 * Pressing the button tears the stub off. `onClaim` may return a promise: the stub tears when it
 * resolves, and stays if it fails.
 */
import { useState } from "react";

const css = `
.uv-ctik { container-type: inline-size; --_paper: var(--uv-surface, #fff3d9); --_a: var(--uv-accent, #1d3a8a); padding: 64px 24px; background: #ef5b3c; color: var(--uv-ink, #1b1712); font: 17px/1.45 Futura, "Century Gothic", "Trebuchet MS", system-ui, sans-serif; overflow: hidden; }
.uv-ctik, .uv-ctik :where(*) { box-sizing: border-box; }
.uv-ctik :where(*) { margin: 0; padding: 0; }
.uv-ctik :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-ctik :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-ctik :where(button, summary, select) { cursor: pointer; }
.uv-ctik :where(a) { color: inherit; text-decoration: none; }
.uv-ctik :where(ul, ol) { list-style: none; }
.uv-ctik :where(fieldset) { min-width: 0; border: 0; }
.uv-ctik :where(svg) { display: block; flex: none; }
.uv-ctik-in { display: grid; grid-template-columns: minmax(0, 1fr) 280px; max-width: 1040px; margin: 0 auto; filter: drop-shadow(0 14px 18px rgb(90 20 5 / .35)); }
.uv-ctik-main, .uv-ctik-stub { --_hole: 14px; background: var(--_paper); }
.uv-ctik-main { padding: 44px 48px; border-radius: 10px 0 0 10px; mask: radial-gradient(circle var(--_hole) at 100% 0, #0000 98%, #000) top / 100% 51% no-repeat, radial-gradient(circle var(--_hole) at 100% 100%, #0000 98%, #000) bottom / 100% 51% no-repeat; }
.uv-ctik-stub { display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 44px 32px; border-inline-start: 3px dashed #d8b98a; border-radius: 0 10px 10px 0; mask: radial-gradient(circle var(--_hole) at 0 0, #0000 98%, #000) top / 100% 51% no-repeat, radial-gradient(circle var(--_hole) at 0 100%, #0000 98%, #000) bottom / 100% 51% no-repeat; transform-origin: 0 100%; transition: rotate .25s, translate .25s; }
.uv-ctik h2 { max-width: 13ch; font-size: clamp(38px, 6.6cqi, 72px); font-weight: 700; line-height: .98; letter-spacing: -.035em; text-wrap: balance; }
.uv-ctik dl { display: flex; flex-wrap: wrap; gap: 16px 40px; margin-top: 36px; }
.uv-ctik dt { font-size: 14px; color: #7a6343; }
.uv-ctik dd { font-size: 19px; font-weight: 600; }
.uv-ctik-stub p { font-size: 26px; font-weight: 700; line-height: 1.15; }
.uv-ctik-stub p small { display: block; margin-top: 6px; font-size: 15px; font-weight: 400; line-height: 1.4; }
.uv-ctik button { width: 100%; padding: 16px 20px; border-radius: 6px; background: var(--_a); color: var(--uv-on, #fff); font-weight: 600; transition: background-color .15s; }
.uv-ctik button:hover { background: color-mix(in srgb, var(--_a) 84%, #000); }
.uv-ctik button:focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
.uv-ctik button:disabled { cursor: default; opacity: .7; }
.uv-ctik-stub:has(button:hover:not(:disabled)) { rotate: 2.5deg; translate: 5px 0; }
.uv-ctik[data-state="done"] .uv-ctik-stub { animation: uv-ctik-tear .7s cubic-bezier(.4, .1, .3, 1) forwards; }
@keyframes uv-ctik-tear { 35% { transform: rotate(9deg) translate(14px, 4px); } 100% { transform: rotate(5deg) translate(26px, 16px); } }
@container (max-width: 720px) {
  .uv-ctik-in { grid-template-columns: minmax(0, 1fr); }
  .uv-ctik-main { padding: 32px 24px; border-radius: 10px 10px 0 0; mask: radial-gradient(circle var(--_hole) at 0 100%, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle var(--_hole) at 100% 100%, #0000 98%, #000) right / 51% 100% no-repeat; }
  .uv-ctik-stub { padding: 32px 24px; border-inline-start: 0; border-top: 3px dashed #d8b98a; border-radius: 0 0 10px 10px; mask: radial-gradient(circle var(--_hole) at 0 0, #0000 98%, #000) left / 51% 100% no-repeat, radial-gradient(circle var(--_hole) at 100% 0, #0000 98%, #000) right / 51% 100% no-repeat; }
}
@media (prefers-reduced-motion: reduce) { .uv-ctik * { transition: none !important; animation-duration: 1ms !important; } }
`;

export function TicketCta({
  title, facts, offer, note, action, done, onClaim,
}: {
  title: string;
  facts: [label: string, value: string][];
  offer: string;
  note: string;
  action: string;
  /** what the button says once it's torn */
  done: string;
  onClaim?: () => void | Promise<void>;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  async function claim() {
    setState("busy");
    try {
      await onClaim?.();
      setState("done");
    } catch {
      setState("idle");
    }
  }
  return (
    <section className="uv-ctik" data-state={state}>
      <style href="uv-cta-ticket" precedence="medium">{css}</style>
      <div className="uv-ctik-in">
        <div className="uv-ctik-main">
          <h2>{title}</h2>
          <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <div className="uv-ctik-stub">
          <p>{offer}<small>{note}</small></p>
          <button type="button" disabled={state !== "idle"} onClick={claim}><span aria-live="polite">{state === "done" ? done : action}</span></button>
        </div>
      </div>
    </section>
  );
}

export default function TicketCtaExample() {
  return (
    <TicketCta
      title="Build a boat in a weekend"
      facts={[["When", "9 and 10 May"], ["Where", "The old slipway"], ["Bring", "Gloves and lunch"]]}
      offer="Twelve places" note="Pay on the day. No tools or experience needed." action="Save my place" done="Yours. See you there"
    />
  );
}
