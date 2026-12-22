"use client";

/**
 * Product reviews with a breakdown. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Reviews title="Reviews of the Alder kettle" reviews={reviews} />
 *
 * The average, the bars and the counts all come from the reviews you pass, so they can't disagree.
 * Press a bar to see only those. The reviews in the example are samples: show your real ones.
 */
import { useState } from "react";

const css = `
.uv-revs { container-type: inline-size; --_a: var(--uv-accent, #b4530a); background: var(--uv-surface, #fff); color: var(--uv-ink, #1d211f); font: 16px/1.55 "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif; }
.uv-revs, .uv-revs :where(*) { box-sizing: border-box; }
.uv-revs :where(*) { margin: 0; padding: 0; }
.uv-revs :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-revs :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-revs :where(button, summary, select) { cursor: pointer; }
.uv-revs :where(a) { color: inherit; text-decoration: none; }
.uv-revs :where(ul, ol) { list-style: none; }
.uv-revs :where(fieldset) { min-width: 0; border: 0; }
.uv-revs :where(svg) { display: block; flex: none; }
.uv-revs :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; border-radius: 4px; }
.uv-revs-in { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 32px 72px; max-width: 1080px; margin: 0 auto; padding: 56px 32px; }
.uv-revs-sum { align-self: start; }
.uv-revs h2 { font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -.01em; }
.uv-revs-avg { display: flex; align-items: center; gap: 14px; margin: 18px 0; }
.uv-revs-avg b { font-size: 60px; font-weight: 700; line-height: 1; letter-spacing: -.04em; }
.uv-revs-avg small { display: block; margin-top: 4px; color: #5d655f; font-size: 14px; }
.uv-revs-stars { display: block; width: 100px; height: 18px; background: linear-gradient(90deg, var(--_a) var(--_v), #dcdfd8 0); mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 18'%3E%3Cpath d='M10 0l2.7 6 6.5.7-4.9 4.4 1.4 6.4L10 14.2l-5.7 3.3 1.4-6.4L.8 6.7 7.3 6z'/%3E%3C/svg%3E") 0 / 20px 18px; }
[dir="rtl"] .uv-revs-stars { scale: -1 1; }
.uv-revs-bars button { display: grid; grid-template-columns: 52px 1fr 24px; align-items: center; gap: 10px; width: 100%; padding: 6px 8px; margin-inline: -8px; border-radius: 6px; font-size: 14.5px; text-align: start; }
.uv-revs-bars button:hover { background: #f2f3ef; }
.uv-revs-bars button[aria-pressed="true"] { background: color-mix(in srgb, var(--_a) 13%, #fff); font-weight: 600; }
.uv-revs-bars button:disabled { color: #68706a; cursor: default; background: none; }
.uv-revs-bars i { height: 8px; border-radius: 4px; background: linear-gradient(var(--_a), var(--_a)) 0 / var(--_p) 100% no-repeat #e7e9e3; }
[dir="rtl"] .uv-revs-bars i { background-position: 100% 0; }
.uv-revs-bars span:last-child { text-align: end; font-variant-numeric: tabular-nums; }
.uv-revs-tools { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 20px; padding-bottom: 14px; border-bottom: 1px solid #dfe2db; }
.uv-revs-tools > div { display: flex; align-items: center; gap: 12px; }
.uv-revs-tools button { color: var(--_a); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.uv-revs-tools select { height: 38px; padding: 0 10px; border: 1px solid #c6cbc2; border-radius: 8px; background: #fff; }
.uv-revs-list > li { padding: 24px 0; border-bottom: 1px solid #dfe2db; }
.uv-revs-list h3 { margin: 10px 0 4px; font-size: 18px; font-weight: 700; }
.uv-revs-list p { max-width: 62ch; }
.uv-revs-by { margin-top: 10px; color: #5d655f; font-size: 14.5px; }
.uv-revs-reply { max-width: 58ch; margin-top: 14px; padding: 12px 16px; border-radius: 10px; background: #f2f3ef; font-size: 15px; }
.uv-revs-reply b { display: block; font-weight: 700; }
@container (max-width: 760px) { .uv-revs-in { grid-template-columns: minmax(0, 1fr); padding: 40px 20px; } }
`;

export type Review = { stars: number; title: string; text: string; name: string; date: string; reply?: string };

const Stars = ({ value }: { value: number }) => <span className="uv-revs-stars" role="img" aria-label={`${value} out of 5`} style={{ "--_v": `${value * 20}%` } as React.CSSProperties} />;
const showDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function Reviews({ title, reviews, shop }: { title: string; reviews: Review[]; shop: string }) {
  const [only, setOnly] = useState(0);
  const [sort, setSort] = useState("new");
  const average = reviews.reduce((n, r) => n + r.stars, 0) / (reviews.length || 1);
  const shown = reviews
    .filter((r) => !only || r.stars === only)
    .sort((a, b) => (sort === "low" ? a.stars - b.stars : sort === "high" ? b.stars - a.stars : 0) || b.date.localeCompare(a.date));
  return (
    <section className="uv-revs">
      <style href="uv-reviews-summary" precedence="medium">{css}</style>
      <div className="uv-revs-in">
        <div className="uv-revs-sum">
          <h2>{title}</h2>
          <div className="uv-revs-avg"><b>{average.toFixed(1)}</b><div><Stars value={Math.round(average * 10) / 10} /><small>{reviews.length} reviews</small></div></div>
          <div className="uv-revs-bars" role="group" aria-label="Show reviews with">
            {[5, 4, 3, 2, 1].map((n) => {
              const count = reviews.filter((r) => r.stars === n).length;
              return (
                <button type="button" key={n} aria-pressed={only === n} disabled={!count} aria-label={`${n} stars, ${count} reviews`} onClick={() => setOnly(only === n ? 0 : n)}>
                  <span>{n} {n === 1 ? "star" : "stars"}</span><i style={{ "--_p": `${(count / reviews.length) * 100}%` } as React.CSSProperties} /><span>{count}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <div className="uv-revs-tools">
            <div><span role="status">Showing {shown.length} of {reviews.length}</span>{only ? <button type="button" onClick={() => setOnly(0)}>Show all</button> : null}</div>
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)}><option value="new">Newest first</option><option value="high">Highest first</option><option value="low">Lowest first</option></select>
          </div>
          <ul className="uv-revs-list">
            {shown.map((r) => (
              <li key={r.title}>
                <Stars value={r.stars} />
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                <p className="uv-revs-by">{r.name}, <time dateTime={r.date}>{showDate(r.date)}</time></p>
                {r.reply ? <div className="uv-revs-reply"><b>{shop} replied</b>{r.reply}</div> : null}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const SAMPLES: Review[] = [
  { stars: 5, title: "Pours exactly where you point it", text: "No dribble down the spout. The handle stays cool, which my old one never managed.", name: "Sample buyer A", date: "2026-11-28" },
  { stars: 3, title: "Lovely, but slow", text: "It takes about a minute longer than my last kettle. I've made peace with it.", name: "Sample buyer B", date: "2026-11-19", reply: "That's fair. The thicker base keeps the water hot for longer, and heating it is the price." },
  { stars: 5, title: "Quiet", text: "I can hear the radio while it boils. That was the whole reason I bought it.", name: "Sample buyer C", date: "2026-10-30" },
  { stars: 4, title: "Good size for two", text: "Three mugs, not four. The lid is stiff for the first week and then it isn't.", name: "Sample buyer D", date: "2026-10-12" },
  { stars: 1, title: "Arrived with a dent", text: "Looked like it had been dropped on the way here.", name: "Sample buyer E", date: "2026-09-21", reply: "We're sorry. A new one went out the next morning and the dented one is yours to keep." },
];

export default function ReviewsExample() {
  return <Reviews title="Reviews of the Alder kettle" reviews={SAMPLES} shop="Alder" />;
}
