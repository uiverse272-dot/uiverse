"use client";

import { useKept } from "../_site/kept";

/** A job costs `base` a year, and `each` more for every thousand you take in. */
const jobs = [
  { name: "Yearly tax return", about: "Filled in, checked twice, sent", base: 180, each: 0.6 },
  { name: "Books kept monthly", about: "You send photos, we do the rest", base: 540, each: 3 },
  { name: "Wages", about: "For up to five people, on time", base: 420, each: 0 },
  { name: "VAT", about: "Four times a year, no drama", base: 280, each: 1 },
  { name: "Someone to ring", about: "Ask anything, as often as you like", base: 90, each: 0 },
];
const money = (n: number) => "£" + n.toLocaleString("en-GB");
const toFive = (n: number) => Math.round(n / 5) * 5;

export function Fees() {
  const [size, setSize] = useKept("size", 60),
    [ticked, setTicked] = useKept("jobs", ["Yearly tax return", "Someone to ring"]);
  const priced = jobs.map((j) => ({ ...j, price: toFive(j.base + j.each * size) }));
  const chosen = priced.filter((j) => ticked.includes(j.name)),
    total = chosen.reduce((sum, j) => sum + j.price, 0);
  const tick = (name: string) => setTicked((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  return (
    <section>
      <h1>Tick what you need</h1>
      <form className="sums-fee" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label className="sums-size">
            <span>
              You take in about <b className="sums-k">{money(size * 1000)}</b> a year
            </span>
            <input
              type="range"
              min="10"
              max="400"
              step="10"
              value={size}
              aria-valuetext={money(size * 1000)}
              onChange={(e) => setSize(+e.target.value)}
            />
          </label>
          {priced.map((j) => (
            <label key={j.name} className="sums-job">
              <input type="checkbox" checked={ticked.includes(j.name)} onChange={() => tick(j.name)} />
              <span>{j.name}</span>
              <b>{money(j.price)}</b>
              <small>{j.about}</small>
            </label>
          ))}
        </div>
        <div className="sums-slip" aria-live="polite">
          <h2>Your year</h2>
          <ul>
            {chosen.map((j) => (
              <li key={j.name}>
                <span>{j.name}</span>
                <span>{j.price}</span>
              </li>
            ))}
            {chosen.length ? null : <li>Nothing ticked</li>}
            <li className="sums-t">
              <span>Total</span>
              <span>{money(total)}</span>
            </li>
          </ul>
          <p>{total ? `or ${money(Math.ceil(total / 12))} a month` : "Lucky you."}</p>
        </div>
      </form>
    </section>
  );
}
