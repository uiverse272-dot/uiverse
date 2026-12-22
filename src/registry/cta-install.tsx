"use client";

/**
 * Install call to action. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <InstallCta title="One command, then lunch." commands={{ npm: "npm i tidewatch", bun: "bun add tidewatch" }} />
 *
 * Tabs for each package manager, and one button that copies the command on show. The tabs are radio
 * buttons, so arrow keys work.
 */
import { useId, useState } from "react";

const css = `
.uv-cins { container-type: inline-size; --_a: var(--uv-accent, #ff9b71); background: var(--uv-surface, #131a3a); color: var(--uv-ink, #eef0fb); font: 17px/1.5 "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif; }
.uv-cins, .uv-cins :where(*) { box-sizing: border-box; }
.uv-cins :where(*) { margin: 0; padding: 0; }
.uv-cins :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-cins :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-cins :where(button, summary, select) { cursor: pointer; }
.uv-cins :where(a) { color: inherit; text-decoration: none; }
.uv-cins :where(ul, ol) { list-style: none; }
.uv-cins :where(fieldset) { min-width: 0; border: 0; }
.uv-cins :where(svg) { display: block; flex: none; }
.uv-cins-in { display: grid; justify-items: start; gap: 36px; max-width: 1080px; margin: 0 auto; padding: 88px 32px; }
.uv-cins h2 { font-size: clamp(44px, 8.6cqi, 104px); font-weight: 700; line-height: .94; letter-spacing: -.05em; text-wrap: balance; }
.uv-cins-box { width: min(100%, 720px); border-radius: 14px; background: #0a0f26; }
.uv-cins fieldset { display: flex; flex-wrap: wrap; gap: 4px; padding: 10px 12px 0; }
.uv-cins legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.uv-cins label { position: relative; padding: 7px 13px; border-radius: 8px; color: #a7b0d6; font-size: 15px; cursor: pointer; }
.uv-cins label:hover { color: #fff; }
.uv-cins label input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-cins label:has(:checked) { background: #232c57; color: #fff; }
.uv-cins label:has(:focus-visible), .uv-cins :is(a, button):focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-cins-line { display: flex; align-items: center; gap: 12px; padding: 12px 12px 14px 24px; }
.uv-cins code { flex: 1; min-width: 0; padding: 8px 0; overflow-x: auto; scrollbar-width: none; font: 18px/1.4 ui-monospace, "SF Mono", Menlo, Consolas, monospace; white-space: nowrap; }
.uv-cins code::before { content: "$ "; color: var(--_a); }
.uv-cins-line button { flex: none; min-width: 96px; height: 44px; padding: 0 18px; border-radius: 9px; background: var(--_a); color: var(--uv-on, #2a0f03); font-size: 16px; font-weight: 600; transition: background-color .15s; }
.uv-cins-line button:hover { background: color-mix(in srgb, var(--_a) 82%, #fff); }
.uv-cins-more { display: flex; flex-wrap: wrap; gap: 8px 28px; color: #b9c1e2; }
.uv-cins-more a { color: #fff; text-decoration: underline; text-decoration-color: var(--_a); text-decoration-thickness: 2px; text-underline-offset: 5px; }
@container (max-width: 520px) { .uv-cins-in { gap: 28px; padding: 56px 16px; } .uv-cins-line { flex-wrap: wrap; padding-inline: 16px; } .uv-cins code { flex-basis: 100%; font-size: 16px; } .uv-cins-line button { flex: 1; } }
@media (prefers-reduced-motion: reduce) { .uv-cins * { transition: none !important; } }
`;

export function InstallCta({
  title, commands, note, link,
}: {
  title: string;
  /** by the name of its tab */
  commands: Record<string, string>;
  note: string;
  link: { label: string; href: string };
}) {
  const id = useId();
  const names = Object.keys(commands);
  const [pick, setPick] = useState(names[0]);
  const [said, setSaid] = useState("Copy");
  async function copy() {
    /* the clipboard is refused on an insecure page: the command stays selectable */
    setSaid(await navigator.clipboard.writeText(commands[pick]).then(() => "Copied", () => "Select it"));
    setTimeout(() => setSaid("Copy"), 1800);
  }
  return (
    <section className="uv-cins">
      <style href="uv-cta-install" precedence="medium">{css}</style>
      <div className="uv-cins-in">
        <h2>{title}</h2>
        <div className="uv-cins-box" dir="ltr">
          <fieldset>
            <legend>Package manager</legend>
            {names.map((n) => <label key={n}><input type="radio" name={id} value={commands[n]} checked={n === pick} onChange={() => setPick(n)} />{n}</label>)}
          </fieldset>
          <div className="uv-cins-line"><code tabIndex={0}>{commands[pick]}</code><button type="button" onClick={copy}><span aria-live="polite">{said}</span></button></div>
        </div>
        <p className="uv-cins-more"><span>{note}</span><a href={link.href}>{link.label}</a></p>
      </div>
    </section>
  );
}

export default function InstallCtaExample() {
  return (
    <InstallCta
      title="One command, then lunch."
      commands={{ npm: "npm install tidewatch", pnpm: "pnpm add tidewatch", yarn: "yarn add tidewatch", bun: "bun add tidewatch" }}
      note="Free for one project." link={{ label: "Read the five-minute guide", href: "#top" }}
    />
  );
}
