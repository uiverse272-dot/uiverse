"use client";

/**
 * Plan comparison table. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <PlanTable title="Compare the plans" plans={plans} groups={[{ title: "Storage", rows: [["Photos", "1,000", true, true]] }]} />
 *
 * A real table with the plan names stuck to the top. Where it's too narrow for every column, it
 * shows one plan at a time with a switch, in CSS alone. Cells are text, or true and false.
 * The prices in the example are samples: put yours in.
 */
import { Fragment, useId } from "react";

const css = `
.uv-pcmp { container-type: inline-size; --_a: var(--uv-accent, #14532d); --_bg: var(--uv-surface, #fdfcf8); background: var(--_bg); color: var(--uv-ink, #1e211c); font: 16.5px/1.45 "Optima", "Candara", "Segoe UI", system-ui, sans-serif; }
.uv-pcmp, .uv-pcmp :where(*) { box-sizing: border-box; }
.uv-pcmp :where(*) { margin: 0; padding: 0; }
.uv-pcmp :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-pcmp :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-pcmp :where(button, summary, select) { cursor: pointer; }
.uv-pcmp :where(a) { color: inherit; text-decoration: none; }
.uv-pcmp :where(ul, ol) { list-style: none; }
.uv-pcmp :where(fieldset) { min-width: 0; border: 0; }
.uv-pcmp :where(svg) { display: block; flex: none; }
.uv-pcmp-in { max-width: 1080px; margin: 0 auto; padding: 56px 32px 64px; }
.uv-pcmp h2 { margin-bottom: 28px; font: 400 clamp(34px, 5cqi, 54px)/1.08 "Iowan Old Style", Palatino, Georgia, serif; letter-spacing: -.02em; }
.uv-pcmp table { width: 100%; border-collapse: collapse; text-align: start; }
.uv-pcmp :is(th, td) { padding: 13px 16px; font-weight: 400; text-align: start; vertical-align: top; }
.uv-pcmp thead :is(th, td) { position: sticky; top: 0; z-index: 1; padding-block: 16px; background: var(--_bg); box-shadow: 0 1.5px 0 currentColor; }
.uv-pcmp thead b { display: block; font-size: 21px; font-weight: 700; }
.uv-pcmp thead span { display: block; margin: 2px 0 14px; color: #5a5f56; }
.uv-pcmp thead a { display: block; max-width: 180px; padding: 10px 14px; border: 1.5px solid var(--_a); border-radius: 8px; color: var(--_a); font-weight: 700; text-align: center; transition: background-color .15s, color .15s; }
.uv-pcmp thead a:hover, .uv-pcmp thead [data-pick] a { background: var(--_a); color: var(--uv-on, #fff); }
.uv-pcmp thead [data-pick] a:hover { background: color-mix(in srgb, var(--_a) 85%, #000); }
.uv-pcmp a:focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
.uv-pcmp tbody th[colspan] { padding-top: 34px; font-size: 19px; font-weight: 700; }
.uv-pcmp tbody tr + tr { border-top: 1px solid #dddccf; }
.uv-pcmp tbody th[scope="row"] { width: 34%; color: #42473f; }
.uv-pcmp [data-pick] { background: #eef3e6; }
.uv-pcmp thead [data-pick] { border-radius: 14px 14px 0 0; }
.uv-pcmp td svg { width: 21px; height: 21px; fill: none; stroke: var(--_a); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.uv-pcmp td svg[data-no] { stroke: #a5a99d; }
.uv-pcmp-sr, .uv-pcmp legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-pcmp fieldset { display: none; }
@container (max-width: 720px) {
  .uv-pcmp-in { padding: 40px 16px 48px; }
  .uv-pcmp fieldset { display: flex; padding: 4px; margin-bottom: 8px; border-radius: 12px; background: #eceade; }
  .uv-pcmp label { position: relative; flex: 1; padding: 10px 4px; border-radius: 9px; font-weight: 700; text-align: center; cursor: pointer; }
  .uv-pcmp label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  .uv-pcmp label:has(:checked) { background: #fff; color: var(--_a); }
  .uv-pcmp label:has(:focus-visible) { outline: 3px solid var(--_a); outline-offset: 1px; }
  .uv-pcmp thead > tr > td { display: none; }
  .uv-pcmp thead a { max-width: none; }
  .uv-pcmp thead tr, .uv-pcmp tbody tr { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); }
  .uv-pcmp thead { position: sticky; top: 0; z-index: 1; display: block; }
  .uv-pcmp thead th { position: static; grid-column: 1 / -1; }
  .uv-pcmp thead span { margin-bottom: 10px; }
  .uv-pcmp tbody th[colspan] { grid-column: 1 / -1; }
  .uv-pcmp tbody th[scope="row"] { width: auto; }
  .uv-pcmp :is(th, td)[data-col], .uv-pcmp thead [data-pick] { background: var(--_bg); border-radius: 0; }
  .uv-pcmp:has([value="0"]:checked) [data-col]:not([data-col="0"]), .uv-pcmp:has([value="1"]:checked) [data-col]:not([data-col="1"]), .uv-pcmp:has([value="2"]:checked) [data-col]:not([data-col="2"]), .uv-pcmp:has([value="3"]:checked) [data-col]:not([data-col="3"]) { display: none; }
}
@media (prefers-reduced-motion: reduce) { .uv-pcmp * { transition: none !important; } }
`;

export type Plan = { name: string; price: string; action: { label: string; href: string }; /** the one you'd recommend */ pick?: boolean };
type Cell = string | boolean;

function Value({ value }: { value: Cell }) {
  if (typeof value === "string") return value;
  return <><svg viewBox="0 0 24 24" aria-hidden="true" data-no={value ? undefined : ""}><path d={value ? "M4 13l5 5L20 6" : "M6 12h12"} /></svg><span className="uv-pcmp-sr">{value ? "Yes" : "No"}</span></>;
}

/** Up to four plans. */
export function PlanTable({ title, plans, groups }: { title: string; plans: Plan[]; groups: { title: string; rows: [label: string, ...cells: Cell[]][] }[] }) {
  const id = useId();
  const start = Math.max(0, plans.findIndex((p) => p.pick));
  const col = (i: number) => ({ "data-col": i, "data-pick": plans[i].pick ? "" : undefined });
  return (
    <section className="uv-pcmp">
      <style href="uv-pricing-compare" precedence="medium">{css}</style>
      <div className="uv-pcmp-in">
        <h2>{title}</h2>
        <fieldset>
          <legend>Plan to show</legend>
          {plans.map((p, i) => <label key={p.name}><input type="radio" name={id} value={i} defaultChecked={i === start} />{p.name}</label>)}
        </fieldset>
        <table>
          <thead><tr><td />{plans.map((p, i) => <th key={p.name} scope="col" {...col(i)}><b>{p.name}</b><span>{p.price}</span><a href={p.action.href}>{p.action.label}</a></th>)}</tr></thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g.title}>
                <tr><th colSpan={plans.length + 1} scope="colgroup">{g.title}</th></tr>
                {g.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((c, i) => <td key={i} {...col(i)}><Value value={c} /></td>)}</tr>)}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const go = (label: string) => ({ label, href: "#top" });

export default function PlanTableExample() {
  return (
    <PlanTable
      title="A plan for every size of garden"
      plans={[{ name: "Window box", price: "Free", action: go("Start growing") }, { name: "Allotment", price: "$6 a month", action: go("Try it for a month"), pick: true }, { name: "Estate", price: "$40 a month", action: go("Talk to us") }]}
      groups={[
        { title: "Planning", rows: [["Beds", "2", "40", "No limit"], ["Planting calendar", true, true, true], ["Frost warnings by text", false, true, true], ["Crop rotation, worked out for you", false, true, true]] },
        { title: "People", rows: [["Gardeners", "1", "5", "No limit"], ["Jobs and rotas", false, true, true], ["Contractor access", false, false, true]] },
        { title: "Help", rows: [["Plant doctor", "The library", "Ask a person", "A person who visits"], ["Reply within", "2 days", "The same day", "An hour"]] },
      ]}
    />
  );
}
