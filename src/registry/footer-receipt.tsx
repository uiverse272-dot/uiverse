"use client";

/**
 * Receipt footer. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ReceiptFooter shop="Halfpast" title="Thank you. Come again." groups={groups} total={…} />
 *
 * The site's links, printed as a till receipt. It feeds out of the slot once, the first time it
 * is drawn, and with reduced motion it is simply there.
 */
import type { ReactNode } from "react";

const css = `
.uv-frec { container-type: inline-size; background: var(--uv-surface, #1f5a41); color: var(--uv-ink, #f7ecd2); font: 16px/1.45 "Rockwell", "Roboto Slab", "Courier New", serif; }
.uv-frec, .uv-frec :where(*) { box-sizing: border-box; }
.uv-frec :where(*) { margin: 0; padding: 0; }
.uv-frec :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-frec :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-frec :where(button, summary, select) { cursor: pointer; }
.uv-frec :where(a) { color: inherit; text-decoration: none; }
.uv-frec :where(ul, ol) { list-style: none; }
.uv-frec :where(fieldset) { min-width: 0; border: 0; }
.uv-frec :where(svg) { display: block; flex: none; }
.uv-frec :focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.uv-frec-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: 32px 64px; max-width: 1120px; margin: 0 auto; padding: 0 40px; }
.uv-frec-say { display: grid; align-content: space-between; gap: 32px; padding: 64px 0 40px; }
.uv-frec h2 { font-size: clamp(44px, 7.2cqi, 84px); white-space: pre-line; font-weight: 700; line-height: .95; letter-spacing: -.03em; }
.uv-frec-act { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; }
.uv-frec-act a:first-child { padding: 14px 24px; background: var(--uv-accent, #ffb627); color: var(--uv-on, #2a1a05); font-weight: 700; transition: translate .15s, box-shadow .15s; }
.uv-frec-act a:first-child:hover { translate: -3px -3px; box-shadow: 6px 6px 0 #0f3425; }
.uv-frec-act a + a { text-decoration: underline; text-underline-offset: 5px; }
/* the slot it feeds out of */
.uv-frec-slot { position: relative; padding: 0 14px; overflow: hidden; overflow: clip; overflow-clip-margin: 20px; }
.uv-frec-slot::before { content: ""; position: absolute; z-index: 1; inset: 0 0 auto; height: 12px; border-radius: 0 0 8px 8px; background: #0f3425; }
.uv-frec-paper { padding: 40px 26px 44px; background: #fffaf0; color: #26241f; font: 14.5px/1.4 ui-monospace, "SF Mono", Menlo, Consolas, monospace; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), 95% 100%, 90% calc(100% - 10px), 85% 100%, 80% calc(100% - 10px), 75% 100%, 70% calc(100% - 10px), 65% 100%, 60% calc(100% - 10px), 55% 100%, 50% calc(100% - 10px), 45% 100%, 40% calc(100% - 10px), 35% 100%, 30% calc(100% - 10px), 25% 100%, 20% calc(100% - 10px), 15% 100%, 10% calc(100% - 10px), 5% 100%, 0 calc(100% - 10px)); animation: uv-frec-feed 1.5s steps(16) both; }
.uv-frec-paper header { text-align: center; }
.uv-frec-paper header b { display: block; font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
.uv-frec-paper h3 { margin: 18px 0 4px; padding-top: 14px; border-top: 1.5px dashed #b9b2a2; font-weight: 700; }
.uv-frec-paper li a { display: flex; align-items: baseline; gap: 8px; padding: 4px 0; }
.uv-frec-paper li a::before { content: ""; order: 1; flex: 1; border-bottom: 1.5px dotted #a49d8d; }
.uv-frec-paper li a span:last-child { order: 2; }
.uv-frec-paper li a:hover { background: #26241f; color: #fffaf0; box-shadow: -8px 0 #26241f, 8px 0 #26241f; }
.uv-frec-total { display: flex; justify-content: space-between; margin-top: 18px; padding: 12px 0; border-block: 3px double #26241f; font-size: 18px; font-weight: 700; }
.uv-frec-bars { height: 46px; margin: 20px 0 8px; background: repeating-linear-gradient(90deg, #26241f 0 2px, transparent 2px 5px, #26241f 5px 9px, transparent 9px 11px, #26241f 11px 12px, transparent 12px 16px, #26241f 16px 19px, transparent 19px 23px); }
.uv-frec-paper small { display: block; font-size: 13px; text-align: center; }
@keyframes uv-frec-feed { from { transform: translateY(-100%); } }
@container (max-width: 760px) {
  .uv-frec-in { grid-template-columns: minmax(0, 1fr); padding: 0 16px; }
  .uv-frec-say { padding: 48px 8px 0; }
}
@media (prefers-reduced-motion: reduce) { .uv-frec *, .uv-frec-paper { animation: none !important; transition: none !important; } }
`;

type Line = { label: string; note: string; href: string };

export function ReceiptFooter({
  shop, address, title, actions, groups, total, note,
}: {
  shop: string;
  address: ReactNode;
  /** a line break in it is kept */
  title: string;
  /** the first is drawn as a button */
  actions: { label: string; href: string }[];
  groups: { title: string; lines: Line[] }[];
  total: [label: string, value: string];
  note: string;
}) {
  return (
    <footer className="uv-frec">
      <style href="uv-footer-receipt" precedence="medium">{css}</style>
      <div className="uv-frec-in">
        <div className="uv-frec-say">
          <h2>{title}</h2>
          <div className="uv-frec-act">{actions.map((a) => <a key={a.label} href={a.href}>{a.label}</a>)}</div>
        </div>
        <div className="uv-frec-slot">
          <div className="uv-frec-paper">
            <header><b>{shop}</b>{address}</header>
            {groups.map((g) => (
              <section key={g.title}>
                <h3>{g.title}</h3>
                <ul>{g.lines.map((l) => <li key={l.label}><a href={l.href}><span>{l.label}</span><span>{l.note}</span></a></li>)}</ul>
              </section>
            ))}
            <p className="uv-frec-total"><span>{total[0]}</span><span>{total[1]}</span></p>
            <div className="uv-frec-bars" aria-hidden="true" />
            <small>{note}</small>
          </div>
        </div>
      </div>
    </footer>
  );
}

const line = (label: string, note: string): Line => ({ label, note, href: "#top" });

export default function ReceiptFooterExample() {
  return (
    <ReceiptFooter
      shop="Halfpast" address={<>14 Tanner&rsquo;s Yard<br />Open 7 to 4, closed Mondays</>}
      title={"Thank you.\nCome again."}
      actions={[{ label: "Order ahead", href: "#top" }, { label: "Find the yard", href: "#top" }]}
      groups={[
        { title: "On the table", lines: [line("Breakfast", "till 11:30"), line("Lunch", "from 12"), line("Beans to take home", "250 g")] },
        { title: "Behind the counter", lines: [line("Our bakers", "4"), line("Work with us", "1 opening"), line("Hire the room", "30 seats")] },
      ]}
      total={["Total", "1 good morning"]} note="Keep this for your records. Or don't."
    />
  );
}
