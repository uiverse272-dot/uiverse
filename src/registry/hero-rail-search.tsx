"use client";

/**
 * Hero with a journey search. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <RailHero title="Go by train. Look out of the window." places={places} onSearch={(trip) => router.push(url(trip))} />
 *
 * From, to, a swap button, the day and how many are going. The date field is the browser's own, and
 * places are suggested as people type.
 */
import { useId, useRef, useState } from "react";

const css = `
.uv-hral { container-type: inline-size; --_a: var(--uv-accent, #cf3926); position: relative; isolation: isolate; display: flex; flex-direction: column; min-height: 680px; background: linear-gradient(#f9e2b6, #f6c89a 62%); color: var(--uv-ink, #23233f); font: 17px/1.45 "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif; overflow: hidden; }
.uv-hral, .uv-hral :where(*) { box-sizing: border-box; }
.uv-hral :where(*) { margin: 0; padding: 0; }
.uv-hral :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-hral :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-hral :where(button, summary, select) { cursor: pointer; }
.uv-hral :where(a) { color: inherit; text-decoration: none; }
.uv-hral :where(ul, ol) { list-style: none; }
.uv-hral :where(fieldset) { min-width: 0; border: 0; }
.uv-hral :where(svg) { display: block; flex: none; }
.uv-hral-in { width: 100%; max-width: 1140px; margin: 0 auto; padding: 60px 32px 0; }
.uv-hral h2 { max-width: 14ch; font-size: clamp(44px, 7.4cqi, 92px); font-weight: 700; line-height: .95; letter-spacing: -.03em; text-wrap: balance; }
.uv-hral form { display: grid; grid-template-columns: minmax(0, 1.3fr) 44px minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, .8fr) auto; align-items: end; gap: 10px; margin-top: 36px; padding: 18px; border-radius: 14px; background: #fffaf0; box-shadow: 0 18px 34px -20px rgb(90 40 10 / .7); }
.uv-hral form > label { min-width: 0; font-weight: 600; }
.uv-hral form :is(input, select) { display: block; width: 100%; min-width: 0; height: 50px; margin-top: 4px; padding: 0 12px; border: 1.5px solid #cdbfa3; border-radius: 9px; background: #fff; font-weight: 400; }
.uv-hral form :is(input, select, button):focus-visible { outline: 3px solid var(--_a); outline-offset: 1px; }
.uv-hral-swap { display: grid; place-items: center; width: 44px; height: 50px; border-radius: 9px; }
.uv-hral-swap:hover { background: #f4e8cf; }
.uv-hral-swap svg { width: 24px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; transition: rotate .3s; }
.uv-hral-go { height: 50px; padding: 0 26px; border-radius: 9px; background: var(--_a); color: var(--uv-on, #fff); font-size: 18px; font-weight: 600; transition: background-color .15s; }
.uv-hral-go:hover { background: color-mix(in srgb, var(--_a) 84%, #000); }
.uv-hral-say { min-height: 27px; margin-top: 12px; font-size: 18px; font-weight: 600; }
.uv-hral-land { flex: 1; position: relative; min-height: 210px; }
.uv-hral-land svg { position: absolute; inset: auto 0 0; width: 100%; height: 260px; }
.uv-hral-far { animation: uv-hral-pan 60s linear infinite; }
.uv-hral-near { animation: uv-hral-pan 14s linear infinite; }
.uv-hral-train { animation: uv-hral-rock .7s ease-in-out infinite alternate; }
.uv-hral-smoke { animation: uv-hral-puff 2.4s ease-out infinite; transform-box: fill-box; transform-origin: 100% 100%; }
.uv-hral-smoke:nth-child(2) { animation-delay: -.8s; }
.uv-hral-smoke:nth-child(3) { animation-delay: -1.6s; }
@keyframes uv-hral-pan { to { transform: translateX(-1280px); } }
@keyframes uv-hral-rock { to { transform: translateY(1.6px); } }
@keyframes uv-hral-puff { from { transform: scale(.3); opacity: .95; } to { transform: translate(-130px, -46px) scale(1.5); opacity: 0; } }
@container (max-width: 940px) { .uv-hral form { grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1fr); } .uv-hral form > label:nth-of-type(n + 3) { grid-column: auto; } .uv-hral form > label:nth-of-type(3) { grid-column: 1 / 3; } .uv-hral-go { grid-column: 1 / -1; } }
@container (max-width: 520px) { .uv-hral-in { padding: 40px 16px 0; } .uv-hral form { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); padding: 14px; } .uv-hral form > label:nth-of-type(-n + 2) { grid-column: 1 / -1; } .uv-hral form > label:nth-of-type(3) { grid-column: auto; } .uv-hral form > label:nth-of-type(1) { grid-row: 1; } .uv-hral form > label:nth-of-type(2) { grid-row: 2; } .uv-hral-swap { z-index: 1; grid-area: 2 / 2; place-self: start end; height: 28px; } .uv-hral-swap svg { rotate: 90deg; } }
@media (prefers-reduced-motion: reduce) { .uv-hral * { animation: none !important; transition: none !important; } }
`;

export type Trip = { from: string; to: string; day: string; people: number };

export function RailHero({
  title, places, from: from0 = "", onSearch,
}: {
  title: string;
  places: string[];
  from?: string;
  /** resolves to the line to show under the form */
  onSearch: (trip: Trip) => string | Promise<string>;
}) {
  const id = useId();
  const [from, setFrom] = useState(from0);
  const [to, setTo] = useState("");
  const [said, setSaid] = useState("");
  const toField = useRef<HTMLInputElement>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setSaid("You're already there. Pick somewhere else to go.");
      return toField.current?.focus();
    }
    const data = new FormData(e.currentTarget);
    setSaid(await onSearch({ from: from.trim(), to: to.trim(), day: String(data.get("day")), people: Number(data.get("people")) }));
  }
  return (
    <section className="uv-hral">
      <style href="uv-hero-rail-search" precedence="medium">{css}</style>
      <div className="uv-hral-in">
        <h2>{title}</h2>
        <form onSubmit={submit}>
          <label>From<input name="from" list={`${id}-places`} required value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <button type="button" className="uv-hral-swap" aria-label="Swap from and to" onClick={() => { setFrom(to); setTo(from); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15l-4-4M20 16H5l4 4" /></svg></button>
          <label>To<input name="to" ref={toField} list={`${id}-places`} required value={to} onChange={(e) => setTo(e.target.value)} /></label>
          <label>Day<input name="day" type="date" required /></label>
          <label>Going<select name="people">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n === 1 ? "Just me" : `${n} people`}</option>)}</select></label>
          <button className="uv-hral-go">Find trains</button>
          <datalist id={`${id}-places`}>{places.map((p) => <option key={p} value={p} />)}</datalist>
        </form>
        <p className="uv-hral-say" role="status">{said}</p>
      </div>
      <div className="uv-hral-land" aria-hidden="true">
        <svg viewBox="0 0 1280 260" preserveAspectRatio="xMidYMax slice">
          <g className="uv-hral-far"><path d={FAR} fill="#e08a62" /><path d={FAR} transform="translate(1280)" fill="#e08a62" /></g>
          <path d="M0 176c220-40 420-30 660-8s420 8 620-18v110H0z" fill="#4c7a5e" />
          <g className="uv-hral-near" fill="#2f5b47"><path d={TREES} /><path d={TREES} transform="translate(1280)" /></g>
          <path d="M0 214h1280v46H0z" fill="#23233f" /><path d="M0 220h1280" stroke="#e9c58e" strokeWidth="4" strokeDasharray="16 12" />
          <g className="uv-hral-train">
            <g><ellipse className="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" /><ellipse className="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" /><ellipse className="uv-hral-smoke" cx="884" cy="118" rx="26" ry="16" fill="#fff" /></g>
            {[290, 480].map((x) => <g key={x}><path d={`M${x} 142h178v58H${x}z`} fill="#d8412f" /><path d={`M${x - 4} 134h186v10H${x - 4}z`} fill="#23233f" />{[14, 54, 94, 134].map((w) => <path key={w} d={`M${x + w} 154h30v22h-30z`} fill="#ffe7ad" />)}<path d={`M${x + 178} 190h12v6h-12z`} fill="#23233f" /><circle cx={x + 34} cy="204" r="11" fill="#12122a" /><circle cx={x + 144} cy="204" r="11" fill="#12122a" /></g>)}
            <path d="M670 122h78v78h-78z" fill="#23507a" /><path d="M660 114h98v10h-98z" fill="#23233f" /><path d="M684 136h40v28h-40z" fill="#ffe7ad" /><path d="M748 150h144c10 0 16 8 16 18v32H748z" fill="#23507a" /><path d="M868 122h26v30h-26zM862 114h38v10h-38z" fill="#23233f" /><path d="M796 136h26v16h-26z" fill="#e9b84a" /><path d="M900 194l34 16h-34z" fill="#23233f" />
            <circle cx="700" cy="200" r="16" fill="#12122a" /><circle cx="776" cy="200" r="16" fill="#12122a" /><circle cx="826" cy="200" r="16" fill="#12122a" /><circle cx="880" cy="204" r="11" fill="#12122a" />
          </g>
        </svg>
      </div>
    </section>
  );
}

/* each is one window wide and starts and ends at the same height, so two in a row never show a seam */
const FAR = "M0 170L120 92l70 44 110-96 120 90 90-50 130 74 100-84 120 70 110-60 120 78 90-46 100 58v90H0z";
const TREES = [60, 130, 330, 520, 575, 760, 960, 1040, 1190].map((x, i) => `M${x} 214v-14h-22l26-${46 + (i % 3) * 14} 26 ${46 + (i % 3) * 14}h-22v14z`).join("");

export default function RailHeroExample() {
  return (
    <RailHero
      title="Go by train. Look out of the window." from="Lisbon" places={["Lisbon", "Porto", "Madrid", "Barcelona", "Lyon", "Turin", "Vienna", "Ljubljana", "Trieste", "Athens"]}
      onSearch={({ from, to, people }) => `Looking for ${people === 1 ? "a window seat" : `${people} seats together`} from ${from} to ${to}…`}
    />
  );
}
