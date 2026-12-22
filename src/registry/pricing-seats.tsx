"use client";

/**
 * Price by the seat. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SeatPricing title="Pay for the chairs you fill" tiers={[{ upTo: 5, price: 0 }, { upTo: 25, price: 9 }]} />
 *
 * Drag the slider and the chairs fill. Each tier is charged at its own rate, like income tax, so
 * the bill never jumps when you add one more person. The working is shown under it.
 * The prices in the example are samples: put yours in.
 */
import { useId, useState } from "react";

const css = `
.uv-pset { container-type: inline-size; --_a: var(--uv-accent, #e8472b); background: var(--uv-surface, #fbd9dc); color: var(--uv-ink, #2b0f1a); font: 17px/1.45 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; }
.uv-pset, .uv-pset :where(*) { box-sizing: border-box; }
.uv-pset :where(*) { margin: 0; padding: 0; }
.uv-pset :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-pset :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-pset :where(button, summary, select) { cursor: pointer; }
.uv-pset :where(a) { color: inherit; text-decoration: none; }
.uv-pset :where(ul, ol) { list-style: none; }
.uv-pset :where(fieldset) { min-width: 0; border: 0; }
.uv-pset :where(svg) { display: block; flex: none; }
.uv-pset-in { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 24px 72px; max-width: 1120px; margin: 0 auto; padding: 64px 32px; }
.uv-pset h2 { grid-column: 1 / -1; font-size: clamp(36px, 5.6cqi, 64px); font-weight: 700; line-height: 1.02; letter-spacing: -.035em; text-wrap: balance; }
.uv-pset label { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; font-size: 19px; font-weight: 600; }
.uv-pset label output { font-size: 34px; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.uv-pset input { width: 100%; height: 36px; margin: 4px 0 20px; appearance: none; cursor: pointer; }
.uv-pset input::-webkit-slider-runnable-track { height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--uv-ink, #2b0f1a) var(--_p), #efb3b9 0); }
.uv-pset input::-moz-range-track { height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--uv-ink, #2b0f1a) var(--_p), #efb3b9 0); }
[dir="rtl"] .uv-pset input { scale: -1 1; direction: ltr; }
.uv-pset input::-webkit-slider-thumb { appearance: none; width: 32px; height: 32px; margin-top: -12px; border: 0; border-radius: 50%; background: var(--uv-ink, #2b0f1a); transition: scale .12s; }
.uv-pset input::-moz-range-thumb { width: 32px; height: 32px; border: 0; border-radius: 50%; background: var(--uv-ink, #2b0f1a); }
.uv-pset input:active::-webkit-slider-thumb { scale: 1.12; }
.uv-pset input:focus-visible { outline: 3px solid var(--_a); outline-offset: 4px; border-radius: 20px; }
.uv-pset-hall { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6px 5px; }
.uv-pset-hall svg { width: 100%; height: auto; fill: #f3bcc2; transition: fill .15s; }
.uv-pset-hall [data-on] { fill: var(--_a); }
.uv-pset-bill { align-self: start; padding: 32px; border-radius: 22px; background: #fff; }
.uv-pset-bill > b { display: block; font-size: 76px; font-weight: 700; line-height: 1; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.uv-pset-bill > b + p { margin: 6px 0 22px; color: #6e4c57; }
.uv-pset-bill li { display: flex; justify-content: space-between; gap: 16px; padding: 9px 0; border-top: 1.5px solid #f3dcdf; font-variant-numeric: tabular-nums; transition: opacity .2s; }
.uv-pset-bill li[data-none] { opacity: .66; }
.uv-pset-bill a { display: block; margin-top: 22px; padding: 16px; border-radius: 12px; background: var(--uv-ink, #2b0f1a); color: #fff; font-weight: 600; text-align: center; transition: background-color .15s; }
.uv-pset-bill a:hover { background: var(--_a); }
.uv-pset-bill a:focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
@container (max-width: 800px) { .uv-pset-in { grid-template-columns: minmax(0, 1fr); padding: 44px 20px; } .uv-pset-hall { grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 4px; } .uv-pset-bill { padding: 24px; } }
@media (prefers-reduced-motion: reduce) { .uv-pset * { transition: none !important; } }
`;

export type Tier = { upTo: number; price: number };

/** how many seats fall in each tier, and what they cost */
export function bill(seats: number, tiers: Tier[]) {
  return tiers.map((t, i) => {
    const from = i ? tiers[i - 1].upTo : 0, count = Math.max(0, Math.min(seats, t.upTo) - from);
    return { from: from + 1, upTo: t.upTo, price: t.price, count, cost: count * t.price };
  });
}

export function SeatPricing({ title, tiers, action, start = 1 }: { title: string; /** in order; the last one sets the most you can pick */ tiers: Tier[]; action: { label: string; href: string }; start?: number }) {
  const id = useId();
  const [seats, setSeats] = useState(start);
  const max = tiers.at(-1)!.upTo, lines = bill(seats, tiers), total = lines.reduce((n, l) => n + l.cost, 0);
  return (
    <section className="uv-pset">
      <style href="uv-pricing-seats" precedence="medium">{css}</style>
      <div className="uv-pset-in">
        <h2>{title}</h2>
        <div>
          <label htmlFor={id}>People on your team<output htmlFor={id}>{seats}</output></label>
          <input id={id} type="range" min={1} max={max} value={seats} aria-valuetext={`${seats} ${seats === 1 ? "person" : "people"}, $${total} a month`} style={{ "--_p": `${((seats - 1) / (max - 1)) * 100}%` } as React.CSSProperties} onChange={(e) => setSeats(+e.target.value)} />
          <div className="uv-pset-hall" aria-hidden="true">
            {Array.from({ length: max }, (_, i) => <svg key={i} viewBox="0 0 20 24" data-on={i < seats ? "" : undefined}><path d="M4 0h12v11H4zM2 13h16v4H2zM3 17h3v7H3zM14 17h3v7h-3z" /></svg>)}
          </div>
        </div>
        <div className="uv-pset-bill">
          <b>${total}</b>
          <p>a month, for {seats === 1 ? "just you" : `${seats} people`}</p>
          <ul>
            {lines.map((l) => (
              <li key={l.from} data-none={l.count ? undefined : ""}><span>{l.from > 1 ? `Seats ${l.from} to ${l.upTo}` : `First ${l.upTo}`}, {l.price ? `$${l.price} each` : "free"}</span><span>${l.cost}</span></li>
            ))}
          </ul>
          <a href={action.href}>{action.label}</a>
        </div>
      </div>
    </section>
  );
}

export default function SeatPricingExample() {
  return <SeatPricing title="Pay for the chairs you fill" start={18} tiers={[{ upTo: 5, price: 0 }, { upTo: 25, price: 9 }, { upTo: 60, price: 6 }]} action={{ label: "Start with five for free", href: "#top" }} />;
}
