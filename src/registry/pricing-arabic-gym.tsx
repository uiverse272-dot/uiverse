"use client";

/**
 * Gym membership prices, right to left. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <GymPricing title="…" terms={["شهر", "٣ أشهر", "سنة"]} plans={plans} />
 *
 * The bar gets a plate for every step up, so the plans compare at a glance. Switching the term is
 * radio buttons and CSS: every price is already on the page.
 * The prices in the example are samples: put yours in.
 */
import { useId } from "react";

const css = `
.uv-pgym { container-type: inline-size; --_a: var(--uv-accent, #ff5c35); background: var(--uv-surface, #16181d); color: var(--uv-ink, #f6f3ec); font: 18px/1.65 "Geeza Pro", "Noto Kufi Arabic", "Segoe UI", Tahoma, sans-serif; }
.uv-pgym, .uv-pgym :where(*) { box-sizing: border-box; }
.uv-pgym :where(*) { margin: 0; padding: 0; }
.uv-pgym :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-pgym :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-pgym :where(button, summary, select) { cursor: pointer; }
.uv-pgym :where(a) { color: inherit; text-decoration: none; }
.uv-pgym :where(ul, ol) { list-style: none; }
.uv-pgym :where(fieldset) { min-width: 0; border: 0; }
.uv-pgym :where(svg) { display: block; flex: none; }
.uv-pgym-in { max-width: 1120px; margin: 0 auto; padding: 64px 28px; }
.uv-pgym-top { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 24px 40px; margin-bottom: 40px; }
.uv-pgym h2 { font-size: clamp(38px, 6cqi, 64px); font-weight: 700; line-height: 1.35; }
.uv-pgym fieldset { display: flex; padding: 5px; border-radius: 12px; background: #2a2d35; }
.uv-pgym legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-pgym label { position: relative; padding: 6px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: background-color .15s, color .15s; }
.uv-pgym label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-pgym label:has(:checked) { background: var(--uv-ink, #f6f3ec); color: #16181d; }
.uv-pgym label:has(:focus-visible), .uv-pgym a:focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
.uv-pgym-plan { display: grid; grid-template-columns: 210px minmax(0, 1.2fr) minmax(0, 1fr) auto; align-items: center; gap: 12px 32px; padding: 26px 0; border-top: 2px solid #3a3e48; }
.uv-pgym-plan:last-child { border-bottom: 2px solid #3a3e48; }
.uv-pgym-bar { width: 210px; height: 86px; }
.uv-pgym-bar path { transition: transform .4s cubic-bezier(.3, 1.4, .5, 1); }
.uv-pgym-plan:hover .uv-pgym-bar path:nth-child(even) { transform: translateX(-5px); }
.uv-pgym-plan:hover .uv-pgym-bar path:nth-child(odd):not(:first-child) { transform: translateX(5px); }
.uv-pgym h3 { font-size: 27px; font-weight: 700; line-height: 1.4; }
.uv-pgym-plan > div > p { color: #bfc2c9; }
.uv-pgym-cost p { display: none; }
.uv-pgym-cost p b { color: var(--uv-ink, #f6f3ec); font-size: 40px; font-weight: 700; line-height: 1.2; }
.uv-pgym-cost small { display: block; font-size: 15.5px; }
.uv-pgym:has([value="0"]:checked) .uv-pgym-cost p:nth-child(1), .uv-pgym:has([value="1"]:checked) .uv-pgym-cost p:nth-child(2), .uv-pgym:has([value="2"]:checked) .uv-pgym-cost p:nth-child(3) { display: block; animation: uv-pgym-in .3s ease-out; }
.uv-pgym-plan a { padding: 11px 26px; border-radius: 10px; background: #2a2d35; font-weight: 700; text-align: center; transition: background-color .15s; }
.uv-pgym-plan a:hover, .uv-pgym-plan[data-pick] a { background: var(--_a); color: var(--uv-on, #1d0a03); }
@keyframes uv-pgym-in { from { opacity: 0; transform: translateY(8px); } }
@container (max-width: 900px) { .uv-pgym-in { padding: 44px 20px; } .uv-pgym-plan { grid-template-columns: minmax(0, 1fr) auto; } .uv-pgym-bar { grid-column: 1 / -1; width: 170px; height: 70px; } .uv-pgym-plan a { align-self: end; } .uv-pgym-plan > div:nth-of-type(1) { grid-column: 1 / -1; } }
@container (max-width: 420px) { .uv-pgym fieldset { width: 100%; } .uv-pgym label { flex: 1; padding-inline: 4px; text-align: center; } .uv-pgym-plan a { padding-inline: 18px; } }
@media (prefers-reduced-motion: reduce) { .uv-pgym * { animation: none !important; transition: none !important; } }
`;

type Price = { total: string; note: string };

/* a barbell seen from the front, with one more pair of plates for each step */
const PLATES = [["#ff5c35", 34], ["#f7c23c", 29], ["#4f8fe0", 24], ["#f6f3ec", 18]] as const;
function Barbell({ plates }: { plates: number }) {
  return (
    <svg className="uv-pgym-bar" viewBox="0 0 210 86" aria-hidden="true">
      <path d="M4 40h202v6H4z" fill="#8d929d" />
      {PLATES.slice(0, plates).flatMap(([color, r], i) => [152 + i * 13, 47 - i * 13].map((x) => <path key={x} d={`M${x} ${43 - r}h11v${r * 2}h-11z`} fill={color} />))}
    </svg>
  );
}

export function GymPricing({
  title, terms, plans,
}: {
  title: string;
  /** three lengths of membership */
  terms: [string, string, string];
  plans: { name: string; text: string; /** one for each term */ prices: [Price, Price, Price]; action: { label: string; href: string }; pick?: boolean }[];
}) {
  const id = useId();
  return (
    <section className="uv-pgym" dir="rtl" lang="ar">
      <style href="uv-pricing-arabic-gym" precedence="medium">{css}</style>
      <div className="uv-pgym-in">
        <div className="uv-pgym-top">
          <h2>{title}</h2>
          <fieldset><legend>مدة الاشتراك</legend>{terms.map((t, i) => <label key={t}><input type="radio" name={id} value={i} defaultChecked={i === 0} />{t}</label>)}</fieldset>
        </div>
        {plans.map((p, i) => (
          <article key={p.name} className="uv-pgym-plan" data-pick={p.pick ? "" : undefined}>
            <Barbell plates={i + 1} />
            <div><h3>{p.name}</h3><p>{p.text}</p></div>
            <div className="uv-pgym-cost">{p.prices.map((x, n) => <p key={n}><b>{x.total}</b><small>{x.note}</small></p>)}</div>
            <a href={p.action.href}>{p.action.label}</a>
          </article>
        ))}
      </div>
    </section>
  );
}

const price = (total: string, note: string): Price => ({ total, note });
const go = { label: "اشترك", href: "#top" };

export default function GymPricingExample() {
  return (
    <GymPricing
      title="اختر وزنك" terms={["شهر", "٣ أشهر", "سنة"]}
      plans={[
        { name: "الصباح", text: "الصالة من السادسة حتى الثانية ظهرًا، كل أيام الأسبوع.", action: go, prices: [price("٤٠٠ جنيه", "كل شهر"), price("١٠٥٠ جنيهًا", "٣٥٠ في الشهر"), price("٣٦٠٠ جنيه", "٣٠٠ في الشهر")] },
        { name: "اليوم كله", text: "الصالة في أي وقت، وحصتان جماعيتان كل أسبوع.", action: go, pick: true, prices: [price("٧٠٠ جنيه", "كل شهر"), price("١٨٠٠ جنيه", "٦٠٠ في الشهر"), price("٦٠٠٠ جنيه", "٥٠٠ في الشهر")] },
        { name: "مع مدرّب", text: "كل ما سبق، وثماني جلسات مع مدرّب يتابع برنامجك وغذاءك.", action: go, prices: [price("٢٢٠٠ جنيه", "كل شهر"), price("٦٠٠٠ جنيه", "٢٠٠٠ في الشهر"), price("٢١٦٠٠ جنيه", "١٨٠٠ في الشهر")] },
      ]}
    />
  );
}
