"use client";

/**
 * Accordion. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Accordion single items={[{ title: "Shipping", content: "Two days." }]} defaultOpen={0} />
 *
 * Built on the native details element, so the browser handles the keyboard, find-in-page and, with
 * `single`, closing the others. The height glides in CSS; where a browser can't, it just opens.
 */
import { useEffect, useId, useState, type ReactNode } from "react";

const css = `
.uv-acc { --_line: var(--uv-line, currentColor); interpolate-size: allow-keywords; border-bottom: 2px solid var(--_line); }
.uv-acc details { border-top: 2px solid var(--_line); }
.uv-acc summary { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 52px; font-weight: 700; font-size: 17px; cursor: pointer; list-style: none; }
.uv-acc summary::-webkit-details-marker { display: none; }
.uv-acc summary:hover { color: var(--uv-accent, inherit); }
.uv-acc summary:focus-visible { outline: 2px solid var(--uv-accent, currentColor); outline-offset: 2px; }
/* the plus turns into a minus */
.uv-acc summary i { flex: none; width: 16px; height: 16px; background: linear-gradient(currentColor, currentColor) center / 100% 2.5px no-repeat, linear-gradient(currentColor, currentColor) center / 2.5px 100% no-repeat; transition: background-size .3s, transform .3s; }
.uv-acc [open] > summary i { background-size: 100% 2.5px, 2.5px 0; transform: rotate(180deg); }
.uv-acc details::details-content { height: 0; overflow: clip; opacity: 0; transition: height .34s cubic-bezier(.3, .8, .3, 1), opacity .3s, content-visibility .34s allow-discrete; }
.uv-acc details[open]::details-content { height: auto; opacity: 1; }
.uv-acc-in { padding-bottom: 18px; }
@media (prefers-reduced-motion: reduce) { .uv-acc details::details-content, .uv-acc summary i { transition: none; } }
`;

export function Accordion({
  items, single = false, defaultOpen,
}: {
  items: { title: ReactNode; content: ReactNode }[];
  /** opening one closes the others */
  single?: boolean;
  /** the index of the section that starts open */
  defaultOpen?: number;
}) {
  const name = useId();
  return (
    <div className="uv-acc">
      <style href="uv-accordion-set" precedence="medium">{css}</style>
      {items.map((item, i) => (
        <details key={i} name={single ? name : undefined} open={i === defaultOpen}>
          <summary>{item.title}<i aria-hidden="true" /></summary>
          <div className="uv-acc-in">{item.content}</div>
        </details>
      ))}
    </div>
  );
}

const FULL = 165;
const stages: [number, string][] = [[0, "Wet the grounds, 40 g"], [35, "Pour to 160 g"], [80, "Pour to 290 g"], [130, "Let it drain"], [FULL, "Done. Enjoy."]];

/* counts ten times too fast, so you can watch it work */
function BrewTimer() {
  const [start, setStart] = useState(0);
  const [secs, setSecs] = useState(0);
  const running = start > 0 && secs < FULL;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs(Math.min(FULL, (Date.now() - start) / 100)), 100);
    return () => clearInterval(id);
  }, [running, start]);
  const left = Math.ceil(FULL - secs);
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 12 }}>
      <div style={{ display: "grid", placeItems: "center", width: 92, height: 92, flex: "none", borderRadius: "50%", background: `radial-gradient(#f6eddc 36px, transparent 37px), conic-gradient(#b0451c ${(secs / FULL) * 360}deg, #d9c8ab 0)` }}>
        <b style={{ fontSize: 20, fontVariantNumeric: "tabular-nums" }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</b>
      </div>
      <div>
        <b role="status">{start ? stages.findLast(([s]) => secs >= s)![1] : "Ready when you are"}</b><br />
        <button type="button" onClick={() => { setSecs(0); setStart(running ? 0 : Date.now()); }} style={{ marginTop: 8, padding: "9px 18px", border: 0, background: "#2b1a10", color: "#f6eddc", font: "inherit", fontWeight: 700, cursor: "pointer" }}>{running ? "Stop" : "Start timer"}</button>
      </div>
    </div>
  );
}

const sizes = [["250 g", "about 14 cups", "$14"], ["500 g", "about 28 cups", "$26"], ["1 kg", "about 55 cups", "$48"]];

export default function AccordionSetExample() {
  return (
    <div style={{ "--uv-accent": "#b0451c", maxWidth: 520, padding: "24px 28px", borderRadius: 4, background: "#f6eddc", color: "#2b1a10", font: '16px/1.45 "Rockwell", "Roboto Slab", Georgia, serif' } as React.CSSProperties}>
      <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, lineHeight: 1.05 }}>Dune No. 4</h2>
      <p style={{ margin: "6px 0 14px", color: "#755c48" }}>Dark roast. Date, cocoa, a little smoke.</p>
      <Accordion
        single defaultOpen={0}
        items={[
          { title: "How to brew", content: <>18 g of coffee, 290 g of water just off the boil. Pour in three goes and stop when the timer does.<BrewTimer /></> },
          { title: "Where it's from", content: "Forty small farms around one washing station, 1,900 metres up. Picked by hand from October to December, then dried on raised beds for three weeks." },
          { title: "Sizes and prices", content: <table style={{ width: "100%" }}><tbody>{sizes.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={c} style={{ padding: "6px 0", textAlign: i === 2 ? "end" : "start" }}>{c}</td>)}</tr>)}</tbody></table> },
          { title: "Keep it fresh", content: "Leave it in the bag, press the air out and keep it in a cupboard. Please don't put it in the fridge." },
        ]}
      />
    </div>
  );
}
