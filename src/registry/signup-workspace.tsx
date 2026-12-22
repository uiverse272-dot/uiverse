"use client";

/**
 * Sign-up with a live preview. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <WorkspaceSignup host="ledgerly.app" onCreate={async (values) => (await create(values)) || "That address is taken."} />
 *
 * People see their own workspace before they've made it: the name, address and colour they choose
 * appear in the preview as they type. `onCreate` returns true, or the message to show.
 */
import { useId, useState } from "react";

const css = `
.uv-sgws { container-type: inline-size; display: grid; --_a: var(--uv-accent, #0f766e); background: var(--uv-surface, #fbfaf6); color: var(--uv-ink, #1c1b17); font: 16.5px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; }
.uv-sgws, .uv-sgws :where(*) { box-sizing: border-box; }
.uv-sgws :where(*) { margin: 0; padding: 0; }
.uv-sgws :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-sgws :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-sgws :where(button, summary, select) { cursor: pointer; }
.uv-sgws :where(a) { color: inherit; text-decoration: none; }
.uv-sgws :where(ul, ol) { list-style: none; }
.uv-sgws :where(fieldset) { min-width: 0; border: 0; }
.uv-sgws :where(svg) { display: block; flex: none; }
.uv-sgws-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); min-height: 640px; }
.uv-sgws form { align-self: center; width: min(100%, 440px); margin: 0 auto; padding: 48px 32px; }
.uv-sgws h2 { font-size: clamp(32px, 4cqi, 42px); font-weight: 700; line-height: 1.08; letter-spacing: -.03em; text-wrap: balance; }
.uv-sgws form > p { margin: 10px 0 28px; color: #5f5c52; }
.uv-sgws-f { margin-bottom: 20px; }
.uv-sgws :is(.uv-sgws-f > label, legend) { display: block; margin-bottom: 6px; font-weight: 600; }
.uv-sgws-box { display: flex; align-items: center; height: 50px; border: 1.5px solid #c9c5b8; border-radius: 10px; background: #fff; transition: border-color .15s; }
.uv-sgws-box:focus-within { border-color: var(--_a); box-shadow: 0 0 0 3px color-mix(in srgb, var(--_a) 18%, transparent); }
.uv-sgws-box input { flex: 1; min-width: 0; height: 100%; padding: 0 14px; }
.uv-sgws-box input:focus { outline: none; }
.uv-sgws-box span { flex: none; padding: 0 14px; color: #5f5c52; }
.uv-sgws-dots { display: flex; gap: 12px; }
.uv-sgws-dots label { position: relative; display: block; width: 38px; height: 38px; border-radius: 50%; background: var(--_c); cursor: pointer; }
.uv-sgws-dots input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-sgws-dots label:has(:checked) { box-shadow: 0 0 0 3px #fbfaf6, 0 0 0 5.5px var(--_c); }
.uv-sgws-dots label:has(:focus-visible) { outline: 2px solid currentColor; outline-offset: 7px; }
.uv-sgws-go { width: 100%; height: 52px; margin-top: 12px; border-radius: 10px; background: var(--_a); color: #fff; font-weight: 600; transition: background-color .2s; }
.uv-sgws-go:hover { filter: brightness(.9); }
.uv-sgws-go:focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
.uv-sgws-say { min-height: 26px; padding-top: 10px; }
.uv-sgws-say[data-bad] { color: #b3261e; }
.uv-sgws-see { display: grid; align-items: end; padding: 72px 0 0 56px; background: color-mix(in srgb, var(--_a) 22%, #fbfaf6); overflow: hidden; transition: background-color .3s; }
.uv-sgws-win { display: flex; flex-direction: column; align-self: stretch; border-radius: 14px 0 0; background: #fff; box-shadow: 0 20px 50px -20px color-mix(in srgb, var(--_a) 70%, #000); overflow: hidden; }
.uv-sgws-bar { display: flex; align-items: center; gap: 7px; height: 46px; padding: 0 16px; background: #efede6; }
.uv-sgws-bar i { width: 11px; height: 11px; border-radius: 50%; background: #cfcabb; }
.uv-sgws-bar b { flex: 1; max-width: 320px; margin-inline-start: 14px; padding: 3px 14px; border-radius: 7px; background: #fff; font-size: 14px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-sgws-app { flex: 1; display: grid; grid-template-columns: 170px minmax(0, 1fr); }
.uv-sgws-app aside { padding: 22px 16px; background: var(--_a); color: #fff; transition: background-color .3s; }
.uv-sgws-mark { display: grid; place-items: center; width: 46px; height: 46px; margin-bottom: 14px; border-radius: 12px; background: #fff; color: var(--_a); font-size: 22px; font-weight: 700; transition: color .3s; }
.uv-sgws-app aside b { display: block; margin-bottom: 20px; font-size: 17px; font-weight: 700; line-height: 1.2; overflow-wrap: anywhere; }
.uv-sgws-app aside span { display: block; height: 9px; margin: 14px 0; border-radius: 5px; background: rgb(255 255 255 / .38); }
.uv-sgws-app main { padding: 26px; }
.uv-sgws-app main h3 { margin-bottom: 18px; font-size: 22px; font-weight: 700; letter-spacing: -.02em; overflow-wrap: anywhere; }
.uv-sgws-app main div { height: 58px; margin-bottom: 12px; border-radius: 10px; background: color-mix(in srgb, var(--_a) 12%, #fff); transition: background-color .3s; }
@container (max-width: 820px) { .uv-sgws-in { grid-template-columns: minmax(0, 1fr); } .uv-sgws form { padding: 40px 20px 24px; } .uv-sgws-see { padding: 28px 0 0 20px; height: 320px; } .uv-sgws-app { grid-template-columns: 118px minmax(0, 1fr); } .uv-sgws-app main { padding: 18px; } .uv-sgws-app aside { padding: 18px 12px; } .uv-sgws-app aside b { font-size: 15px; } }
@media (prefers-reduced-motion: reduce) { .uv-sgws * { transition: none !important; } }
`;

export type Workspace = { name: string; address: string; color: string };

/** "Moss & Fern" becomes "moss-fern" */
export const toAddress = (name: string) => name.normalize("NFD").toLowerCase().replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

export function WorkspaceSignup({
  title, intro, host, colors, onCreate,
}: {
  title: string;
  intro: string;
  host: string;
  colors: { name: string; value: string }[];
  onCreate: (w: Workspace) => true | string | Promise<true | string>;
}) {
  const id = useId();
  const [name, setName] = useState("");
  /* follows the name until it's edited by hand */
  const [own, setOwn] = useState<string | null>(null);
  const [color, setColor] = useState(colors[0].value);
  const [said, setSaid] = useState<[text: string, bad?: boolean]>([""]);
  const address = own ?? toAddress(name);
  const title_ = name.trim() || "Your workspace";
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !address) return setSaid(["Give your workspace a name first.", true]);
    const answer = await onCreate({ name: name.trim(), address, color });
    setSaid(answer === true ? [`${address}.${host} is yours.`] : [answer, true]);
  }
  return (
    <section className="uv-sgws" style={{ "--uv-accent": color } as React.CSSProperties}>
      <style href="uv-signup-workspace" precedence="medium">{css}</style>
      <div className="uv-sgws-in">
        <form onSubmit={submit}>
          <h2>{title}</h2>
          <p>{intro}</p>
          <div className="uv-sgws-f">
            <label htmlFor={`${id}-n`}>Name</label>
            <div className="uv-sgws-box"><input id={`${id}-n`} name="name" autoComplete="organization" maxLength={40} placeholder="Moss & Fern" value={name} onChange={(e) => { setName(e.target.value); setSaid([""]); }} /></div>
          </div>
          <div className="uv-sgws-f">
            <label htmlFor={`${id}-a`}>Address</label>
            <div className="uv-sgws-box" dir="ltr"><input id={`${id}-a`} name="address" autoCapitalize="none" spellCheck={false} placeholder="moss-fern" value={address} onChange={(e) => { setOwn(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30)); setSaid([""]); }} onBlur={() => own === "" && setOwn(null)} /><span>.{host}</span></div>
          </div>
          <fieldset className="uv-sgws-f">
            <legend>Colour</legend>
            <div className="uv-sgws-dots">{colors.map((c) => <label key={c.value} title={c.name} style={{ "--_c": c.value } as React.CSSProperties}><input type="radio" name="color" aria-label={c.name} value={c.value} checked={c.value === color} onChange={() => setColor(c.value)} /></label>)}</div>
          </fieldset>
          <button className="uv-sgws-go">Create it</button>
          <p className="uv-sgws-say" role="status" data-bad={said[1] ? "" : undefined}>{said[0]}</p>
        </form>
        <div className="uv-sgws-see" aria-hidden="true">
          <div className="uv-sgws-win">
            <div className="uv-sgws-bar"><i /><i /><i /><b>{address || "your-address"}.{host}</b></div>
            <div className="uv-sgws-app">
              <aside><div className="uv-sgws-mark">{title_[0].toUpperCase()}</div><b>{title_}</b><span /><span style={{ width: "72%" }} /><span style={{ width: "86%" }} /><span style={{ width: "60%" }} /></aside>
              <main><h3>Good morning, {title_}</h3><div /><div /><div /><div /></main>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function WorkspaceSignupExample() {
  return (
    <WorkspaceSignup
      title="Make a home for your shop's books" intro="Free for a month. No card." host="ledgerly.app"
      colors={[{ name: "Teal", value: "#0f766e" }, { name: "Brick", value: "#b4402a" }, { name: "Plum", value: "#7a2e65" }, { name: "Blue", value: "#2856a8" }, { name: "Olive", value: "#5d6b1c" }]}
      onCreate={({ address }) => address !== "admin" || "That address is taken. Try another."}
    />
  );
}
