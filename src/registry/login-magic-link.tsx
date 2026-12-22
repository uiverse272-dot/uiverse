"use client";

/**
 * Sign-in by email link. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <MagicLink title="Sign in with your email" onSend={(email) => sendLink(email)} />
 *
 * No password. The address goes into an envelope, the envelope shuts, and the form says what to do
 * next: open the inbox, send it again after a wait, or fix a typo.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-lmag { container-type: inline-size; --_a: var(--uv-accent, #5a2d82); display: grid; justify-items: center; padding: 64px 20px; background: var(--uv-surface, #d9c9ef); color: var(--uv-ink, #2a1440); font: 17px/1.5 "Avenir Next", Avenir, "Segoe UI", system-ui, sans-serif; text-align: center; overflow: hidden; }
.uv-lmag, .uv-lmag :where(*) { box-sizing: border-box; }
.uv-lmag :where(*) { margin: 0; padding: 0; }
.uv-lmag :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-lmag :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-lmag :where(button, summary, select) { cursor: pointer; }
.uv-lmag :where(a) { color: inherit; text-decoration: none; }
.uv-lmag :where(ul, ol) { list-style: none; }
.uv-lmag :where(fieldset) { min-width: 0; border: 0; }
.uv-lmag :where(svg) { display: block; flex: none; }
.uv-lmag > div { width: min(100%, 460px); }
/* the envelope: back, letter, pocket, flap */
.uv-lmag-env { position: relative; width: 236px; height: 150px; margin: 74px auto 36px; perspective: 700px; }
.uv-lmag-env > * { position: absolute; inset: 0; }
.uv-lmag-back { border-radius: 8px; background: #6f3f9c; }
.uv-lmag-letter { inset: 10px 14px auto; height: 132px; padding: 16px; border-radius: 5px; background: #fffdf8; font-size: 15px; font-weight: 600; text-align: start; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transform: translateY(-62px); transition: transform .45s cubic-bezier(.5, 0, .3, 1); }
.uv-lmag-letter::after { content: ""; display: block; height: 44px; margin-top: 10px; background: repeating-linear-gradient(#e4daf0 0 3px, transparent 3px 14px); }
.uv-lmag-pocket { border-radius: 8px; background: linear-gradient(to top right, #8e5cbf 50%, transparent 50.5%) 0 0 / 50% 100% no-repeat, linear-gradient(to top left, #8e5cbf 50%, transparent 50.5%) 100% 0 / 50% 100% no-repeat, linear-gradient(to top right, transparent 50%, #9d6dcd 50.5%) 100% 100% / 0 0 no-repeat; }
.uv-lmag-pocket::after { content: ""; position: absolute; inset: 42% 0 0; border-radius: 0 0 8px 8px; background: #a57bd3; clip-path: polygon(0 100%, 50% 0, 100% 100%); }
.uv-lmag-flap { height: 92px; background: #7c49ab; clip-path: polygon(0 0, 100% 0, 50% 100%); transform-origin: 50% 0; transform: rotateX(180deg); transition: transform .4s ease-in-out .38s; }
.uv-lmag[data-sent] .uv-lmag-letter { transform: none; }
.uv-lmag[data-sent] .uv-lmag-flap { z-index: 1; transform: none; background: #b48fdd; }
.uv-lmag[data-sent] .uv-lmag-env { animation: uv-lmag-go .5s ease-out .8s; }
.uv-lmag h2 { font-size: clamp(30px, 8cqi, 42px); font-weight: 700; line-height: 1.08; letter-spacing: -.03em; text-wrap: balance; }
.uv-lmag h2:focus { outline: none; }
.uv-lmag h2 + p { margin: 12px 0 26px; overflow-wrap: anywhere; }
.uv-lmag form { display: flex; flex-wrap: wrap; gap: 8px; text-align: start; }
.uv-lmag form label { flex-basis: 100%; font-weight: 600; }
.uv-lmag input { flex: 1 1 200px; min-width: 0; height: 52px; padding: 0 16px; border: 2px solid transparent; border-radius: 12px; background: #fff; }
.uv-lmag input:focus { outline: none; border-color: var(--_a); }
.uv-lmag input[aria-invalid="true"] { border-color: #b3261e; }
.uv-lmag-go { height: 52px; padding: 0 24px; border-radius: 12px; background: var(--_a); color: var(--uv-on, #fff); font-weight: 600; transition: background-color .15s; }
.uv-lmag-go:hover { background: color-mix(in srgb, var(--_a) 82%, #000); }
.uv-lmag :is(button, a):focus-visible { outline: 3px solid var(--_a); outline-offset: 3px; }
.uv-lmag-err { flex-basis: 100%; min-height: 24px; color: #9a1b14; font-size: 15.5px; }
.uv-lmag-next { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 28px; min-height: 84px; align-content: start; }
.uv-lmag-next button { font-weight: 600; text-decoration: underline; text-underline-offset: 5px; }
.uv-lmag-next button:disabled { color: inherit; opacity: .7; text-decoration: none; cursor: default; font-variant-numeric: tabular-nums; }
@keyframes uv-lmag-go { 40% { transform: translateY(-14px) rotate(-3deg); } }
@container (max-width: 440px) { .uv-lmag-go { flex: 1 0 100%; } }
@media (prefers-reduced-motion: reduce) { .uv-lmag * { transition: none !important; animation: none !important; } }
`;

export function MagicLink({ title, intro, onSend, wait = 30 }: { title: string; intro: string; onSend: (email: string) => void | Promise<void>; /** seconds before it can be sent again */ wait?: number }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [bad, setBad] = useState("");
  const [left, setLeft] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!left) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  /* the field that had the focus is gone, so the new heading takes it and is read out */
  useEffect(() => { if (sent) heading.current?.focus(); }, [sent]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setBad(email.trim() ? "That address looks incomplete." : "Type your email address first.");
      return input.current?.focus();
    }
    setBad("");
    try {
      await onSend(email.trim());
      setSent(true);
      setLeft(wait);
    } catch {
      setBad("It didn't send. Try again in a moment.");
    }
  }
  return (
    <section className="uv-lmag" data-sent={sent ? "" : undefined}>
      <style href="uv-login-magic-link" precedence="medium">{css}</style>
      <div>
        <div className="uv-lmag-env" aria-hidden="true">
          <div className="uv-lmag-back" /><div className="uv-lmag-flap" /><div className="uv-lmag-letter">{email || "To: you"}</div><div className="uv-lmag-pocket" />
        </div>
        <h2 ref={heading} tabIndex={-1}>{sent ? "Check your inbox" : title}</h2>
        <p>{sent ? `We sent a link to ${email.trim()}. It works once, for fifteen minutes.` : intro}</p>
        {sent ? (
          <div className="uv-lmag-next">
            <button type="button" disabled={left > 0} onClick={() => send()}>{left ? `Send again in ${left}s` : "Send it again"}</button>
            <button type="button" onClick={() => { setSent(false); setLeft(0); setTimeout(() => input.current?.focus()); }}>Wrong address?</button>
          </div>
        ) : (
          <form noValidate onSubmit={send}>
            <label htmlFor={id}>Email</label>
            <input id={id} ref={input} type="email" autoComplete="email" value={email} aria-invalid={bad !== ""} aria-describedby={`${id}-bad`} onChange={(e) => { setEmail(e.target.value); setBad(""); }} />
            <button className="uv-lmag-go">Send the link</button>
            <p className="uv-lmag-err" id={`${id}-bad`} role="alert">{bad}</p>
          </form>
        )}
      </div>
    </section>
  );
}

export default function MagicLinkExample() {
  return <MagicLink title="Sign in with your email" intro="We'll post you a link. There's no password to forget." onSend={() => {}} />;
}
