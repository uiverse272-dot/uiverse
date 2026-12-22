"use client";

/**
 * Pricing toggle. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Pricing plans={[{ name: "Pro", monthly: 29, yearly: 23.2, features: ["Unlimited projects"] }]} />
 *
 * A sliding control, and prices that count to their new value instead of jumping. `yearly` is the
 * price per month when paid by the year. <CountTo> works on its own for any number.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const css = `
.uv-price, .uv-price * { box-sizing: border-box; }
.uv-price { --_a: var(--uv-accent, #a78bfa); container-type: inline-size; display: grid; justify-items: center; gap: 26px; color: #f4f4f5; font-size: 14px; line-height: 1.4; }
.uv-price-seg { position: relative; display: grid; grid-template-columns: 1fr 1fr; margin: 0; padding: 4px; border: 1px solid #27272a; border-radius: 99px; background: #18181b; }
.uv-price-seg::before { content: ""; position: absolute; top: 4px; bottom: 4px; inset-inline-start: 4px; width: calc(50% - 4px); border-radius: 99px; background: #f4f4f5; transition: inset-inline-start .45s cubic-bezier(.2, .8, .2, 1.15); }
.uv-price-seg:has(label:last-of-type :checked)::before { inset-inline-start: 50%; }
.uv-price-seg label { position: relative; display: grid; grid-auto-flow: column; gap: 6px; align-items: center; justify-content: center; height: 36px; padding: 0 18px; border-radius: 99px; color: #a1a1aa; font-weight: 600; white-space: nowrap; cursor: pointer; transition: color .3s; }
.uv-price-seg input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
.uv-price-seg label:has(:checked) { color: #0b0b0f; }
.uv-price-seg label:has(:focus-visible) { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-price-seg small { font-size: 11px; color: #22c55e; }
.uv-price-seg label:has(:checked) small { color: #15803d; }
.uv-price-plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr)); gap: 14px; width: 100%; }
.uv-price-plan { display: flex; flex-direction: column; padding: 22px; border: 1px solid #27272a; border-radius: 18px; background: #111114; }
.uv-price-plan[data-badge] { border-color: color-mix(in srgb, var(--_a) 40%, #111114); background: linear-gradient(180deg, color-mix(in srgb, var(--_a) 16%, #111114), #111114 70%); }
.uv-price-plan > div:first-child { display: flex; align-items: center; justify-content: space-between; min-height: 24px; font-weight: 650; }
.uv-price-plan > div:first-child small { padding: 3px 9px; border-radius: 99px; background: color-mix(in srgb, var(--_a) 24%, #111114); color: color-mix(in srgb, var(--_a) 70%, #fff); font-size: 11px; font-weight: 600; }
.uv-price-num { display: flex; align-items: baseline; gap: 6px; margin-top: 14px; color: #8f8f99; }
.uv-price-num b { color: #f4f4f5; font-size: 44px; font-weight: 700; line-height: 1.3; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.uv-price-note { min-height: 18px; margin: 0; color: #8f8f99; font-size: 12.5px; }
.uv-price ul { display: grid; gap: 8px; margin: 16px 0 20px; padding: 0; list-style: none; color: #d4d4d8; }
.uv-price li::before { content: "✓"; margin-inline-end: 8px; color: var(--_a); }
.uv-price-act { margin-top: auto; }
@media (prefers-reduced-motion: reduce) { .uv-price *, .uv-price *::before { transition: none !important; } }
`;

/** Shows `value`, and counts to it whenever it changes. */
export function CountTo({ value, format = String, ms = 600 }: { value: number; format?: (value: number) => string; ms?: number }) {
  const out = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  const show = useRef(format);
  useEffect(() => { show.current = format; });
  useLayoutEffect(() => { /* before paint, or the new value would flash first */
    const start = from.current;
    if (start === value) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; return; }
    const t0 = performance.now();
    let frame = 0;
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      from.current = k < 1 ? start + (value - start) * (1 - (1 - k) ** 3) : value;
      out.current!.textContent = show.current(from.current);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    step(t0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, ms]);
  /* the key gives React a fresh node each time, since the counting writes to it directly */
  return <span ref={out} key={value}>{format(value)}</span>;
}

export type Plan = { name: string; monthly: number; /** per month, paid by the year */ yearly: number; features: string[]; badge?: string; action?: ReactNode };

export function Pricing({ plans, currency = "USD", locale = "en-US", saving, words = {} }: { plans: Plan[]; currency?: string; locale?: string; /** beside the yearly choice, such as "−20%" */ saving?: string; words?: { monthly?: string; yearly?: string; per?: string; billed?: string; period?: string } }) {
  const [yearly, setYearly] = useState(false);
  const name = useId();
  const w = { monthly: "Monthly", yearly: "Yearly", per: "/ month", billed: "billed yearly", period: "Billing period", ...words };
  /* whole prices stay whole; while counting towards 23.20 the cents show */
  const money = (cents: boolean) => (v: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(v);
  return (
    <div className="uv-price">
      <style href="uv-pricing-toggle" precedence="medium">{css}</style>
      <div className="uv-price-seg" role="radiogroup" aria-label={w.period}>
        <label><input type="radio" name={name} checked={!yearly} onChange={() => setYearly(false)} />{w.monthly}</label>
        <label><input type="radio" name={name} checked={yearly} onChange={() => setYearly(true)} />{w.yearly}{saving ? <small>{saving}</small> : null}</label>
      </div>
      <div className="uv-price-plans">
        {plans.map((p) => {
          const price = yearly ? p.yearly : p.monthly, year = p.yearly * 12;
          return (
            <section key={p.name} className="uv-price-plan" aria-label={p.name} data-badge={p.badge}>
              <div>{p.name}{p.badge ? <small>{p.badge}</small> : null}</div>
              <div className="uv-price-num"><b><CountTo value={price} format={money(price % 1 !== 0)} /></b>{w.per}</div>
              <p className="uv-price-note">{yearly ? `${money(year % 1 !== 0)(year)} ${w.billed}` : ""}</p>
              <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              {p.action ? <div className="uv-price-act">{p.action}</div> : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function PricingToggleExample() {
  const buy = (label: string, main = false) => <button type="button" style={{ width: "100%", height: 42, border: "1px solid #3f3f46", borderRadius: 10, background: main ? "#a78bfa" : "none", color: main ? "#160c2e" : "#f4f4f5", font: "inherit", fontWeight: 600, cursor: "pointer" }}>{label}</button>;
  return (
    <div style={{ maxWidth: 700, padding: "28px 24px", borderRadius: 18, background: "#0b0b0f", fontFamily: 'ui-sans-serif, system-ui, "Segoe UI", sans-serif' }}>
      <Pricing
        saving="−20%"
        plans={[
          { name: "Starter", monthly: 12, yearly: 9.6, features: ["3 projects", "Basic analytics", "Email support"], action: buy("Choose Starter") },
          { name: "Pro", monthly: 29, yearly: 23.2, badge: "Popular", features: ["Unlimited projects", "Advanced analytics", "Priority support"], action: buy("Choose Pro", true) },
        ]}
      />
    </div>
  );
}
