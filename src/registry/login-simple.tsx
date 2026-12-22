"use client";

/**
 * Sign-in form. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <LoginForm name="Tallybook" onLogin={async ({ email, password }) => (await signIn(email, password)) || "Those don't match."} onPasskey={passkey} />
 *
 * `onLogin` returns true, or the message to show. The form keeps what was typed, puts the focus on
 * what needs fixing, and works with password managers.
 */
import { useId, useRef, useState } from "react";

const css = `
.uv-lsim { --_a: var(--uv-accent, #1f4fd8); --_r: var(--uv-radius, 10px); width: 100%; max-width: 400px; color: var(--uv-ink, #14181f); font: 16px/1.45 "Helvetica Neue", Helvetica, Arial, system-ui, sans-serif; }
.uv-lsim, .uv-lsim :where(*) { box-sizing: border-box; }
.uv-lsim :where(*) { margin: 0; padding: 0; }
.uv-lsim :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-lsim :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-lsim :where(button, summary, select) { cursor: pointer; }
.uv-lsim :where(a) { color: inherit; text-decoration: none; }
.uv-lsim :where(ul, ol) { list-style: none; }
.uv-lsim :where(fieldset) { min-width: 0; border: 0; }
.uv-lsim :where(svg) { display: block; flex: none; }
.uv-lsim :is(a, button):focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; border-radius: 4px; }
.uv-lsim h2 { font-size: 30px; font-weight: 700; line-height: 1.15; letter-spacing: -.025em; }
.uv-lsim h2 + p { margin: 8px 0 28px; color: #59616e; }
.uv-lsim a { color: var(--_a); font-weight: 500; }
.uv-lsim a:hover { text-decoration: underline; text-underline-offset: 3px; }
.uv-lsim-key { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; height: 48px; border: 1px solid #c3c9d4; border-radius: var(--_r); background: #fff; font-weight: 500; transition: border-color .15s; }
.uv-lsim-key:hover { border-color: #14181f; }
.uv-lsim-key svg { width: 20px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.uv-lsim-or { display: flex; align-items: center; gap: 14px; margin: 22px 0; color: #59616e; font-size: 14.5px; }
.uv-lsim-or::before, .uv-lsim-or::after { content: ""; flex: 1; height: 1px; background: #d8dce4; }
.uv-lsim-f { display: grid; grid-template-columns: 1fr auto; margin-bottom: 18px; }
.uv-lsim-f label { padding-bottom: 6px; font-size: 15px; font-weight: 600; }
.uv-lsim-f a { font-size: 15px; }
.uv-lsim-f > div { position: relative; grid-column: 1 / -1; }
.uv-lsim-f input { width: 100%; height: 48px; padding: 0 14px; border: 1px solid #c3c9d4; border-radius: var(--_r); background: #fff; transition: border-color .15s, box-shadow .15s; }
.uv-lsim-f input:focus { outline: none; border-color: var(--_a); box-shadow: 0 0 0 3px color-mix(in srgb, var(--_a) 18%, transparent); }
.uv-lsim-f input[aria-invalid="true"] { border-color: #c62828; }
.uv-lsim-f input[name="password"] { padding-inline-end: 68px; }
.uv-lsim-f div button { position: absolute; inset-block: 6px; inset-inline-end: 6px; padding: 0 10px; border-radius: 6px; color: #59616e; font-size: 14.5px; font-weight: 500; }
.uv-lsim-f div button:hover { background: #eef0f4; color: inherit; }
.uv-lsim-err { grid-column: 1 / -1; color: #b42121; font-size: 14.5px; }
.uv-lsim-err:not(:empty) { padding-top: 6px; }
.uv-lsim-go { width: 100%; height: 50px; margin-top: 6px; border-radius: var(--_r); background: var(--_a); color: var(--uv-on, #fff); font-weight: 600; transition: background-color .15s; }
.uv-lsim-go:hover { background: color-mix(in srgb, var(--_a) 86%, #000); }
.uv-lsim-go[aria-disabled="true"] { opacity: .75; cursor: progress; }
.uv-lsim-new { margin-top: 24px; color: #59616e; text-align: center; }
@media (prefers-reduced-motion: reduce) { .uv-lsim * { transition: none !important; } }
`;

type Errors = { email?: string; password?: string };

export function LoginForm({
  name, onLogin, onPasskey, forgot = "/forgot", signup = "/signup",
}: {
  name: string;
  onLogin: (values: { email: string; password: string }) => true | string | Promise<true | string>;
  onPasskey?: () => void;
  forgot?: string;
  signup?: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [shown, setShown] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const fail = (e: Errors) => { setErrors(e); (form.current!.elements.namedItem(e.email ? "email" : "password") as HTMLElement).focus(); };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "idle") return;
    const data = new FormData(e.currentTarget), email = String(data.get("email")).trim(), password = String(data.get("password"));
    const bad: Errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) bad.email = email ? "That address looks incomplete." : "Enter your email address.";
    if (!password) bad.password = "Enter your password.";
    if (bad.email || bad.password) return fail(bad);
    setErrors({});
    setState("busy");
    const answer = await onLogin({ email, password });
    setState(answer === true ? "done" : "idle");
    if (answer !== true) fail({ password: answer });
  }
  const invalid = (key: keyof Errors) => ({ "aria-invalid": !!errors[key], "aria-describedby": `${id}-${key}` });
  return (
    <form className="uv-lsim" ref={form} noValidate onSubmit={submit}>
      <style href="uv-login-simple" precedence="medium">{css}</style>
      <h2>Sign in to {name}</h2>
      <p>New here? <a href={signup}>Create an account</a></p>
      {onPasskey ? (
        <>
          <button type="button" className="uv-lsim-key" onClick={onPasskey}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM11 12h10v4M17 12v3" /></svg>Use a passkey</button>
          <p className="uv-lsim-or">or</p>
        </>
      ) : null}
      <div className="uv-lsim-f">
        <label htmlFor={`${id}-e`}>Email</label>
        <div><input id={`${id}-e`} name="email" type="email" autoComplete="username" {...invalid("email")} /></div>
        <p className="uv-lsim-err" id={`${id}-email`}>{errors.email}</p>
      </div>
      <div className="uv-lsim-f">
        <label htmlFor={`${id}-p`}>Password</label><a href={forgot}>Forgot it?</a>
        <div>
          <input id={`${id}-p`} name="password" type={shown ? "text" : "password"} autoComplete="current-password" {...invalid("password")} />
          <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
        </div>
        <p className="uv-lsim-err" id={`${id}-password`} role="alert">{errors.password}</p>
      </div>
      <button className="uv-lsim-go" aria-disabled={state !== "idle"}><span aria-live="polite">{{ idle: "Sign in", busy: "Signing in…", done: "You're in" }[state]}</span></button>
    </form>
  );
}

export default function LoginFormExample() {
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 660, padding: "40px 20px", background: "#eef1f6", color: "#14181f" }}>
      <LoginForm
        name="Tallybook" forgot="#forgot" signup="#signup" onPasskey={() => {}}
        onLogin={async ({ password }) => { await new Promise((r) => setTimeout(r, 600)); return password === "tally" || "Those don't match. Try the password “tally”."; }}
      />
    </div>
  );
}
