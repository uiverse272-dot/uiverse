"use client";

/**
 * Event sign-up that makes your badge. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <BadgeSignup event="Small Machines" when="3 to 5 June" kinds={kinds} onJoin={register} />
 *
 * The badge on the lanyard fills in as people type, and swings when they change something.
 */
import { useId, useState } from "react";

const css = `
.uv-sgbd { container-type: inline-size; display: grid; background: var(--uv-surface, #f6d33c); color: var(--uv-ink, #17140a); font: 17px/1.45 "Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", system-ui, sans-serif; overflow: hidden; }
.uv-sgbd, .uv-sgbd :where(*) { box-sizing: border-box; }
.uv-sgbd :where(*) { margin: 0; padding: 0; }
.uv-sgbd :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-sgbd :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-sgbd :where(button, summary, select) { cursor: pointer; }
.uv-sgbd :where(a) { color: inherit; text-decoration: none; }
.uv-sgbd :where(ul, ol) { list-style: none; }
.uv-sgbd :where(fieldset) { min-width: 0; border: 0; }
.uv-sgbd :where(svg) { display: block; flex: none; }
.uv-sgbd-in { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 56px; max-width: 1080px; min-height: 660px; margin: 0 auto; padding: 0 32px; }
.uv-sgbd form { align-self: center; padding: 48px 0; }
.uv-sgbd h2 { font-size: clamp(46px, 7.4cqi, 84px); font-weight: 800; line-height: .9; letter-spacing: -.02em; text-wrap: balance; }
.uv-sgbd form > p { max-width: 40ch; margin: 16px 0 26px; font-size: 19px; }
.uv-sgbd-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 14px; }
.uv-sgbd :is(.uv-sgbd-two label, legend) { font-size: 18px; font-weight: 700; }
.uv-sgbd-two input { display: block; width: 100%; height: 50px; margin-top: 4px; padding: 0 12px; border: 3px solid currentColor; background: #fff; font-weight: 400; }
.uv-sgbd fieldset { margin: 18px 0 24px; }
.uv-sgbd fieldset div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
.uv-sgbd fieldset label { position: relative; padding: 9px 16px; border: 3px solid currentColor; font-weight: 700; cursor: pointer; }
.uv-sgbd fieldset label:hover { background: #ffe98a; }
.uv-sgbd fieldset input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-sgbd fieldset label:has(:checked) { background: var(--_k); color: #fff; }
.uv-sgbd-go { height: 56px; padding: 0 30px; background: #17140a; color: #fff; font-size: 20px; font-weight: 700; transition: translate .12s; }
.uv-sgbd-go:hover { translate: 0 -2px; }
.uv-sgbd :is(input, button):focus-visible, .uv-sgbd label:has(:focus-visible) { outline: 3px solid #17140a; outline-offset: 3px; }
.uv-sgbd-say { min-height: 28px; margin: 12px 0 0 !important; font-weight: 700; }
/* the badge hangs from the top edge and swings from there */
.uv-sgbd-hang { display: grid; justify-items: center; align-content: start; transform-origin: 50% 0; animation: uv-sgbd-swing 1.6s ease-out; }
.uv-sgbd-hang > svg { width: 200px; height: 190px; margin-bottom: -14px; }
.uv-sgbd-card { position: relative; width: min(100%, 330px); min-height: 400px; display: flex; flex-direction: column; border-radius: 16px; background: #fff; box-shadow: 0 26px 40px -22px rgb(60 45 0 / .8); overflow: hidden; }
.uv-sgbd-card::before { content: ""; position: absolute; top: 14px; left: 50%; width: 62px; height: 13px; margin-left: -31px; border-radius: 9px; background: #17140a; }
.uv-sgbd-card header { padding: 44px 24px 18px; background: var(--_k); color: #fff; font-size: 21px; font-weight: 700; line-height: 1.15; transition: background-color .25s; }
.uv-sgbd-card header small { display: block; font-size: 16px; font-weight: 500; }
.uv-sgbd-who { flex: 1; display: grid; align-content: center; gap: 8px; padding: 20px 24px; }
.uv-sgbd-who b { font-size: 50px; font-weight: 800; line-height: .92; letter-spacing: -.02em; overflow-wrap: anywhere; }
.uv-sgbd-who b[data-long] { font-size: 36px; }
.uv-sgbd-who span { font-size: 20px; overflow-wrap: anywhere; }
.uv-sgbd-who [data-empty] { color: #736e5c; }
.uv-sgbd-card footer { padding: 12px 24px; border-top: 3px solid var(--_k); color: var(--_k); font-size: 20px; font-weight: 800; transition: color .25s, border-color .25s; }
@keyframes uv-sgbd-swing { 0% { rotate: 0deg; } 18% { rotate: 5deg; } 42% { rotate: -3.4deg; } 66% { rotate: 1.8deg; } 85% { rotate: -.7deg; } 100% { rotate: 0deg; } }
@container (max-width: 760px) { .uv-sgbd-in { grid-template-columns: minmax(0, 1fr); padding: 0 20px 48px; } .uv-sgbd-hang { order: -1; } .uv-sgbd-hang > svg { height: 70px; } .uv-sgbd-card { min-height: 320px; } .uv-sgbd form { padding: 36px 0 0; } }
@media (prefers-reduced-motion: reduce) { .uv-sgbd * { animation: none !important; transition: none !important; } }
`;

export type Attendee = { name: string; from: string; kind: string };

export function BadgeSignup({
  event, when, intro, kinds, onJoin,
}: {
  event: string;
  when: string;
  intro: string;
  /** each has a colour dark enough for white text */
  kinds: { name: string; color: string }[];
  /** resolves to the message to show */
  onJoin: (a: Attendee) => string | Promise<string>;
}) {
  const id = useId();
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [kind, setKind] = useState(kinds[0]);
  const [said, setSaid] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaid(await onJoin({ name: name.trim(), from: from.trim(), kind: kind.name }));
  }
  return (
    <section className="uv-sgbd" style={{ "--_k": kind.color } as React.CSSProperties}>
      <style href="uv-signup-badge" precedence="medium">{css}</style>
      <div className="uv-sgbd-in">
        <form onSubmit={submit}>
          <h2>{event}</h2>
          <p>{intro}</p>
          <div className="uv-sgbd-two">
            <label>Your name<input name="name" autoComplete="name" required maxLength={32} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>Where you&rsquo;re from<input name="from" maxLength={32} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          </div>
          <fieldset>
            <legend>I&rsquo;m coming to</legend>
            <div>{kinds.map((k) => <label key={k.name} style={{ "--_k": k.color } as React.CSSProperties}><input type="radio" name={`${id}-kind`} value={k.name} checked={k === kind} onChange={() => setKind(k)} />{k.name}</label>)}</div>
          </fieldset>
          <button className="uv-sgbd-go">Print my badge</button>
          <p className="uv-sgbd-say" role="status">{said}</p>
        </form>
        {/* a new key on a change of kind restarts the swing */}
        <div className="uv-sgbd-hang" key={kind.name + said} aria-hidden="true">
          <svg viewBox="0 0 200 190" preserveAspectRatio="xMidYMax slice"><path d="M30-40L92 176h16L170-40h-24l-46 172L54-40z" fill={kind.color} /><path d="M86 168h28v22H86z" fill="#8d8f94" /></svg>
          <div className="uv-sgbd-card">
            <header>{event}<small>{when}</small></header>
            <div className="uv-sgbd-who">
              <b data-long={name.length > 12 ? "" : undefined} data-empty={name ? undefined : ""}>{name || "Your name"}</b>
              <span data-empty={from ? undefined : ""}>{from || "somewhere"}</span>
            </div>
            <footer>{kind.name}</footer>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function BadgeSignupExample() {
  return (
    <BadgeSignup
      event="Small Machines" when="3 to 5 June, the old tram depot" intro="Three days of clocks, looms, music boxes and people who fix them. Come and take something apart."
      kinds={[{ name: "Watch", color: "#c8321f" }, { name: "Build", color: "#1b57a6" }, { name: "Teach", color: "#1f6b43" }]}
      onJoin={({ name }) => `See you in June, ${name}.`}
    />
  );
}
