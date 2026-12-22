"use client";

/**
 * Product footer. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ProductFooter name="Plinth" line="Records for small museums." columns={columns} legal={legal} />
 *
 * The theme switch works in CSS alone, by setting color-scheme on the footer. Pass `onTheme` to
 * apply the choice to your whole page. It lays itself out by its own width, not the window's.
 */
import { useId } from "react";

const css = `
.uv-fpro { container-type: inline-size; color-scheme: light dark; --_ink: light-dark(#15171a, #f1f2ee); --_soft: light-dark(#5c6168, #a0a59f); --_line: light-dark(#e2e3de, #2c302d); --_a: var(--uv-accent, light-dark(#0f7a4a, #6fd8a2)); background: light-dark(#fbfbf9, #141614); color: var(--_ink); font: 15px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; transition: background-color .25s, color .25s; }
.uv-fpro, .uv-fpro :where(*) { box-sizing: border-box; }
.uv-fpro :where(*) { margin: 0; padding: 0; }
.uv-fpro :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-fpro :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-fpro :where(button, summary, select) { cursor: pointer; }
.uv-fpro :where(a) { color: inherit; text-decoration: none; }
.uv-fpro :where(ul, ol) { list-style: none; }
.uv-fpro :where(fieldset) { min-width: 0; border: 0; }
.uv-fpro :where(svg) { display: block; flex: none; }
.uv-fpro:has([value="light"]:checked) { color-scheme: light; }
.uv-fpro:has([value="dark"]:checked) { color-scheme: dark; }
.uv-fpro :focus-visible { outline: 2px solid var(--_a); outline-offset: 3px; border-radius: 3px; }
.uv-fpro-in { max-width: 1160px; margin: 0 auto; padding: 56px 32px 24px; }
.uv-fpro-top { display: grid; grid-template-columns: minmax(0, 1.7fr) repeat(3, minmax(0, 1fr)); gap: 40px 32px; }
.uv-fpro-name { display: inline-flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 700; letter-spacing: -.02em; }
.uv-fpro-name svg { width: 24px; height: 24px; fill: var(--_a); }
.uv-fpro-about p { max-width: 30ch; margin: 12px 0 20px; color: var(--_soft); }
.uv-fpro-state { display: inline-flex; align-items: center; gap: 9px; font-size: 14px; text-decoration: underline; text-decoration-color: var(--_line); text-underline-offset: 4px; }
.uv-fpro-state::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--_a); }
.uv-fpro h2 { margin-bottom: 12px; font-size: 15px; font-weight: 600; }
.uv-fpro li a { display: inline-block; padding: 5px 0; color: var(--_soft); transition: color .15s; }
.uv-fpro a:hover { color: var(--_a); }
.uv-fpro-end { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; margin-top: 48px; padding-top: 20px; border-top: 1px solid var(--_line); color: var(--_soft); font-size: 14px; }
.uv-fpro-end ul { display: flex; flex-wrap: wrap; gap: 0 20px; }
.uv-fpro fieldset { display: flex; margin-inline-start: auto; padding: 3px; border: 1px solid var(--_line); border-radius: 999px; }
.uv-fpro legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-fpro label { position: relative; display: block; padding: 5px 13px; border-radius: 999px; cursor: pointer; transition: background-color .15s; }
.uv-fpro label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-fpro label:has(:checked) { background: var(--_ink); color: light-dark(#fff, #141614); }
.uv-fpro label:has(:focus-visible) { outline: 2px solid var(--_a); outline-offset: 2px; }
@container (max-width: 760px) {
  .uv-fpro-in { padding: 40px 20px 20px; }
  .uv-fpro-top { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .uv-fpro-about { grid-column: 1 / -1; }
  .uv-fpro fieldset { margin-inline-start: 0; order: -1; }
  .uv-fpro-end { gap: 16px 100%; }
}
@media (prefers-reduced-motion: reduce) { .uv-fpro, .uv-fpro * { transition: none !important; } }
`;

type Link = { label: string; href: string };
export type Theme = "system" | "light" | "dark";

export function ProductFooter({
  name, line, columns, legal, status, note, onTheme,
}: {
  name: string;
  line: string;
  columns: { title: string; links: Link[] }[];
  legal: Link[];
  status?: Link;
  note?: string;
  onTheme?: (theme: Theme) => void;
}) {
  const id = useId();
  return (
    <footer className="uv-fpro">
      <style href="uv-footer-product" precedence="medium">{css}</style>
      <div className="uv-fpro-in">
        <div className="uv-fpro-top">
          <div className="uv-fpro-about">
            <a className="uv-fpro-name" href="#top">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2h8v3H8zM9 6h6v11H9zM6 18h12v2H6zM3 21h18v2H3z" /></svg>
              {name}
            </a>
            <p>{line}</p>
            {status ? <a className="uv-fpro-state" href={status.href}>{status.label}</a> : null}
          </div>
          {columns.map((c, i) => (
            <nav key={c.title} aria-labelledby={`${id}-${i}`}>
              <h2 id={`${id}-${i}`}>{c.title}</h2>
              <ul>{c.links.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="uv-fpro-end">
          {note ? <span>{note}</span> : null}
          <ul>{legal.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>
          <fieldset>
            <legend>Theme</legend>
            {(["system", "light", "dark"] as const).map((t) => (
              <label key={t}><input type="radio" name={`${id}-theme`} value={t} defaultChecked={t === "system"} onChange={() => onTheme?.(t)} />{t[0].toUpperCase() + t.slice(1)}</label>
            ))}
          </fieldset>
        </div>
      </div>
    </footer>
  );
}

const links = (...labels: string[]) => labels.map((label) => ({ label, href: "#top" }));

export default function ProductFooterExample() {
  return (
    <ProductFooter
      name="Plinth" line="Collection records for museums too small to have a registrar."
      status={{ label: "Everything is running", href: "#top" }} note="© 2026 Plinth"
      columns={[
        { title: "Product", links: links("Object records", "Loans in and out", "Public catalogue", "Pricing") },
        { title: "Help", links: links("Moving from spreadsheets", "Guides", "Write to us") },
        { title: "Company", links: links("About", "Museums we work with", "Jobs") },
      ]}
      legal={links("Privacy", "Terms", "Accessibility")}
    />
  );
}
