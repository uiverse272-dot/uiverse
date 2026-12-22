"use client";

/**
 * Sign-in with polite neighbours. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ShutterLogin title="Welcome home" onLogin={({ email, password }) => signIn(email, password)} />
 *
 * A house where everyone closes their shutters while you type your password, and peeks when you show
 * it. The shutters are CSS: they watch the form with :has(), so there's nothing to wire up.
 */
import { useId, useState, type ReactNode } from "react";

const css = `
.uv-lshu { container-type: inline-size; display: grid; --_a: var(--uv-accent, #b3312c); --_shut: 0; background: var(--uv-surface, #fdf4e3); color: var(--uv-ink, #2a211b); font: 17px/1.45 "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif; }
.uv-lshu, .uv-lshu :where(*) { box-sizing: border-box; }
.uv-lshu :where(*) { margin: 0; padding: 0; }
.uv-lshu :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-lshu :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-lshu :where(button, summary, select) { cursor: pointer; }
.uv-lshu :where(a) { color: inherit; text-decoration: none; }
.uv-lshu :where(ul, ol) { list-style: none; }
.uv-lshu :where(fieldset) { min-width: 0; border: 0; }
.uv-lshu :where(svg) { display: block; flex: none; }
.uv-lshu:has([name="password"]:focus) { --_shut: 1; }
.uv-lshu:has([name="password"][type="text"]) { --_shut: .45; }
.uv-lshu-in { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); min-height: 640px; }
.uv-lshu-house { display: grid; place-items: end center; background: #9ed2e0; overflow: hidden; }
.uv-lshu-house { position: relative; }
.uv-lshu-house svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.uv-lshu-l, .uv-lshu-r { transform-box: fill-box; transition: transform .38s cubic-bezier(.4, 0, .3, 1); }
.uv-lshu-l { transform-origin: 0 50%; transform: scaleX(calc(.16 + var(--_shut) * .84)); }
.uv-lshu-r { transform-origin: 100% 50%; transform: scaleX(calc(.16 + var(--_shut) * .84)); }
.uv-lshu g:nth-of-type(2n) > :is(.uv-lshu-l, .uv-lshu-r) { transition-delay: .07s; }
.uv-lshu g:nth-of-type(3n) > :is(.uv-lshu-l, .uv-lshu-r) { transition-delay: .13s; }
.uv-lshu form { align-self: center; width: min(100%, 420px); margin: 0 auto; padding: 48px 28px; }
.uv-lshu h2 { font-size: clamp(38px, 5cqi, 54px); font-weight: 700; line-height: 1; letter-spacing: -.02em; }
.uv-lshu form > p { margin: 12px 0 28px; }
.uv-lshu-f { position: relative; margin-bottom: 18px; }
.uv-lshu-f label { display: block; margin-bottom: 6px; font-weight: 600; }
.uv-lshu-f input { width: 100%; height: 50px; padding: 0 14px; border: 2px solid currentColor; border-radius: 4px; background: #fff; }
.uv-lshu-f input[name="password"] { padding-inline-end: 74px; }
.uv-lshu :focus-visible { outline: 3px solid #f0a830; outline-offset: 2px; }
.uv-lshu-f input:user-invalid { border-color: var(--_a); }
.uv-lshu-f small { display: none; margin-top: 5px; color: var(--_a); font-size: 15px; }
.uv-lshu-f:has(:user-invalid) small { display: block; }
.uv-lshu-f button { position: absolute; top: 37px; inset-inline-end: 7px; height: 36px; padding: 0 10px; font-size: 16px; text-decoration: underline; text-underline-offset: 4px; }
.uv-lshu-go { width: 100%; height: 54px; margin-top: 8px; border-radius: 4px; background: var(--_a); color: var(--uv-on, #fff); font-size: 18px; font-weight: 600; transition: background-color .15s; }
.uv-lshu-go:hover { background: color-mix(in srgb, var(--_a) 84%, #000); }
.uv-lshu-say { min-height: 25px; margin: 14px 0 0 !important; font-weight: 600; }
@container (max-width: 760px) { .uv-lshu-in { grid-template-columns: minmax(0, 1fr); } .uv-lshu-house { height: 250px; } .uv-lshu form { padding: 32px 20px 40px; } }
@media (prefers-reduced-motion: reduce) { .uv-lshu * { transition: none !important; } }
`;

export function ShutterLogin({
  title, intro, onLogin,
}: {
  title: string;
  intro: string;
  /** resolves to the message to show under the button */
  onLogin: (values: { email: string; password: string }) => string | Promise<string>;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const [said, setSaid] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSaid(await onLogin({ email: String(data.get("email")), password: String(data.get("password")) }));
  }
  return (
    <section className="uv-lshu">
      <style href="uv-login-shutters" precedence="medium">{css}</style>
      <div className="uv-lshu-in">
        <div className="uv-lshu-house"><House /></div>
        <form onSubmit={submit}>
          <h2>{title}</h2>
          <p>{intro}</p>
          <div className="uv-lshu-f">
            <label htmlFor={`${id}-e`}>Email</label>
            <input id={`${id}-e`} name="email" type="email" autoComplete="username" required aria-describedby={`${id}-eh`} />
            <small id={`${id}-eh`}>We need the whole address, like you@example.com.</small>
          </div>
          <div className="uv-lshu-f">
            <label htmlFor={`${id}-p`}>Password</label>
            <input id={`${id}-p`} name="password" type={shown ? "text" : "password"} autoComplete="current-password" required aria-describedby={`${id}-ph`} />
            <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
            <small id={`${id}-ph`}>Your password goes here.</small>
          </div>
          <button className="uv-lshu-go">Let me in</button>
          <p className="uv-lshu-say" role="status">{said}</p>
        </form>
      </div>
    </section>
  );
}

function Window({ x, y, room = "#ffd98a", children }: { x: number; y: number; room?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6-6h92v122H-6z" fill="#fff3dc" /><path d="M0 0h80v110H0z" fill={room} />
      {children}
      <path className="uv-lshu-l" d="M0 0h40v110H0zM6 12h28M6 24h28M6 36h28M6 48h28M6 60h28M6 72h28M6 84h28M6 96h28" fill="#2f7d6b" stroke="#1f5c4e" strokeWidth="3" />
      <path className="uv-lshu-r" d="M40 0h40v110H40zM46 12h28M46 24h28M46 36h28M46 48h28M46 60h28M46 72h28M46 84h28M46 96h28" fill="#2f7d6b" stroke="#1f5c4e" strokeWidth="3" />
      <path d="M-12 112H92v10H-12z" fill="#fff3dc" />
    </g>
  );
}
const Head = ({ skin, hair, shirt }: { skin: string; hair: string; shirt: string }) => <><path d="M16 110c0-22 10-32 24-32s24 10 24 32z" fill={shirt} /><circle cx="40" cy="58" r="19" fill={skin} /><path d="M20 58c0-16 8-24 20-24s20 8 20 24c-6-10-12-13-20-13s-14 3-20 13z" fill={hair} /><circle cx="34" cy="60" r="2.2" fill="#2a1a12" /><circle cx="46" cy="60" r="2.2" fill="#2a1a12" /></>;

const House = () => (
  <svg viewBox="0 0 560 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle cx="470" cy="84" r="38" fill="#fff3dc" /><path d="M0 560h560v80H0z" fill="#6f8f4c" />
    <path d="M60 170h440v420H60z" fill="#ee9a72" /><path d="M36 170L80 96h400l44 74z" fill="#9b3b30" /><path d="M380 60h40v60h-40z" fill="#c96a4d" />
    <Window x={104} y={210}><Head skin="#e3a880" hair="#5b2a16" shirt="#3b6ea5" /></Window>
    <Window x={240} y={210} room="#bfe0c8"><path d="M20 110V70h40v40zM26 70c-10-30 10-34 14-14 4-20 24-16 14 14z" fill="#2f6b4f" /></Window>
    <Window x={376} y={210}><Head skin="#8a5636" hair="#1d120d" shirt="#e8b23a" /></Window>
    <Window x={104} y={390} room="#f6b9a6"><path d="M18 110c-4-34 8-46 22-46s28 14 24 46z" fill="#4a4651" /><path d="M24 58l4-16 10 10h8l10-10 2 16c2 14-6 22-17 22s-19-8-17-22z" fill="#4a4651" /><circle cx="33" cy="62" r="2.5" fill="#ffe27a" /><circle cx="49" cy="62" r="2.5" fill="#ffe27a" /></Window>
    <Window x={376} y={390}><Head skin="#f3cfae" hair="#d8d4cc" shirt="#8b4a7c" /></Window>
    <path d="M232 590V420c0-30 20-46 48-46s48 16 48 46v170z" fill="#fff3dc" /><path d="M242 590V424c0-24 16-38 38-38s38 14 38 38v166z" fill="#26536b" /><circle cx="306" cy="494" r="5" fill="#f0a830" />
    <path d="M216 590h128v14H216z" fill="#d9c7a6" />
  </svg>
);

export default function ShutterLoginExample() {
  return <ShutterLogin title="Welcome home" intro="Sign in to book the laundry, the roof or the spare room." onLogin={() => "Come on in, the kettle's on."} />;
}
