"use client";

/**
 * Form field set. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Field label="Work email" type="email" check={(v) => (v.includes("@") ? "" : "Add the @.")} />
 *
 * A field waits until you leave it before it complains, then clears as you fix it. `check` returns
 * an error, or "" when the value is fine, and may be async. The form uses the browser's own
 * validation, so an invalid field stops the submit and takes the focus.
 */
import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";

const css = `
.uv-field { --_a: var(--uv-accent, #2a4fc9); --_bad: #b3261e; --_good: #17704a; --_soft: #5a6883; display: grid; gap: 5px; align-content: start; min-width: 0; font-size: 15px; }
.uv-field, .uv-field * { box-sizing: border-box; }
.uv-field > label { display: flex; justify-content: space-between; font-weight: 600; font-size: 14px; }
.uv-field > label i { font-style: normal; font-weight: 400; color: var(--_soft); }
.uv-field-box { display: flex; align-items: center; min-height: 44px; border: 1.5px solid #bcc7da; border-radius: var(--uv-radius, 6px); background: #fff; color: #14203a; transition: border-color .15s, box-shadow .15s; }
.uv-field-box:hover { border-color: #8d9cba; }
.uv-field-box:focus-within { border-color: var(--_a); box-shadow: 0 0 0 3px color-mix(in srgb, var(--_a) 18%, transparent); }
.uv-field-box input, .uv-field-box textarea { flex: 1; min-width: 0; height: 40px; margin: 0; padding: 0 12px; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.uv-field-box textarea { display: block; height: auto; min-height: 62px; max-height: 160px; padding: 9px 12px; resize: none; field-sizing: content; }
.uv-field-box ::placeholder { color: #75829b; opacity: 1; }
.uv-field-box > span { padding-inline-start: 12px; color: var(--_soft); }
.uv-field-box > span + input { padding-inline-start: 2px; }
.uv-field-box > button { height: 40px; margin: 0; padding: 0 12px; border: 0; border-radius: 5px; background: none; color: var(--_a); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
.uv-field-box > svg { width: 20px; height: 20px; margin-inline-end: 11px; flex: none; fill: none; stroke: var(--_good); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 20; stroke-dashoffset: 20; transition: stroke-dashoffset .25s; }
.uv-field[data-state="ok"] .uv-field-box > svg { stroke-dashoffset: 0; }
.uv-field[data-state="busy"] .uv-field-box > svg { stroke: var(--_soft); stroke-dashoffset: 8; animation: uv-field-busy .8s linear infinite; }
@keyframes uv-field-busy { to { stroke-dashoffset: -32; } }
.uv-field-msg { min-height: 18px; margin: 0; font-size: 13px; line-height: 1.4; color: var(--_soft); }
.uv-field[data-state="bad"] .uv-field-box { border-color: var(--_bad); }
.uv-field[data-state="bad"] .uv-field-msg { color: var(--_bad); font-weight: 500; }
.uv-field-meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; height: 4px; margin-top: 2px; }
.uv-field-meter i { border-radius: 2px; background: #dfe5ef; transition: background .2s; }
@media (prefers-reduced-motion: reduce) { .uv-field * { transition: none !important; animation: none !important; } }
`;

type Check = (value: string) => string | Promise<string>;
type FieldProps = Omit<ComponentProps<"input">, "prefix" | "onChange" | "children"> & {
  label: string;
  hint?: ReactNode;
  /** a second word beside the label, such as "Optional" */
  aside?: ReactNode;
  /** text before the value, such as "@" or "https://" */
  prefix?: ReactNode;
  check?: Check;
  onChange?: (value: string) => void;
  /** draws a textarea that grows, with a counter when there is a maxLength */
  multiline?: boolean;
  /** drawn between the box and the message */
  children?: ReactNode;
};

export function Field({
  label, hint, aside, prefix, check, onChange, multiline, children, defaultValue = "", type = "text", required, maxLength, className = "", ...props
}: FieldProps) {
  const id = useId();
  const [value, setValue] = useState(String(defaultValue));
  const [state, setState] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  const [error, setError] = useState("");
  const [shown, setShown] = useState(false);
  const input = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function test(v: string) {
    const turn = ++run.current;
    clearTimeout(timer.current);
    const missing = required && !v.trim() ? `Enter ${label.toLowerCase()}.` : "";
    const answer = missing || (v && check ? check(v) : "");
    if (typeof answer !== "string") setState("busy");
    const text = await answer;
    if (turn !== run.current) return; /* a newer value is being checked */
    input.current?.setCustomValidity(text);
    setError(text);
    setState(text ? "bad" : v ? "ok" : "idle");
  }
  function change(v: string) {
    setValue(v);
    onChange?.(v);
    run.current++;
    input.current?.setCustomValidity("");
    if (state !== "bad") setState("idle");
    /* once a field has complained it re-checks as you type, a beat after you pause */
    clearTimeout(timer.current);
    if (state === "bad") timer.current = setTimeout(() => test(v), 250);
  }

  const secret = type === "password";
  const shared = {
    ...props, id, ref: input, value, maxLength, "aria-invalid": state === "bad", "aria-describedby": `${id}-msg`,
    onChange: (e: { target: { value: string } }) => change(e.target.value),
    onBlur: () => { if (value) void test(value); },
    onInvalid: (e: React.FormEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      /* our message replaces the browser's bubble, and with it the browser's focus on the first bad field */
      e.preventDefault();
      if (e.currentTarget.form?.querySelector("input:invalid, select:invalid, textarea:invalid") === e.currentTarget) e.currentTarget.focus();
      void test(value);
    },
  };
  return (
    <div className={`uv-field ${className}`} data-state={state}>
      <style href="uv-form-fields" precedence="medium">{css}</style>
      <label htmlFor={id}>{label}<i>{aside ?? (multiline && maxLength ? `${value.length} / ${maxLength}` : null)}</i></label>
      <div className="uv-field-box">
        {prefix ? <span>{prefix}</span> : null}
        {multiline ? (
          <textarea {...(shared as ComponentProps<"textarea">)} required={required} rows={2} />
        ) : (
          <input {...shared} required={required} type={secret && shown ? "text" : type} />
        )}
        {secret ? (
          <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? "Hide" : "Show"}</button>
        ) : multiline ? null : (
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7" /></svg>
        )}
      </div>
      {children}
      <p className="uv-field-msg" id={`${id}-msg`} aria-live="polite">{state === "bad" ? error : state === "busy" ? "Checking…" : hint}</p>
    </div>
  );
}

export function passwordStrength(v: string) {
  if (v.length < 6) return v ? 1 : 0;
  return Math.min(4, 1 + Number(v.length >= 10) + Number(/\d|[^\w\s]/.test(v)) + Number((/[a-z]/.test(v) && /[A-Z]/.test(v)) || v.length >= 16));
}

/** A password field with a four-step strength meter. */
export function PasswordField({ min = 10, onChange, ...props }: Omit<FieldProps, "type" | "check" | "children"> & { min?: number }) {
  const [score, setScore] = useState(0);
  const colour = ["", "#b3261e", "#b86a00", "#4c8a2c", "#17704a"][score];
  return (
    <Field
      type="password"
      autoComplete="new-password"
      hint={score ? `${["", "Weak", "Fair", "Good", "Strong"][score]} password.` : `At least ${min} characters.`}
      check={(v) => (v.length < min ? `${min - v.length} more character${min - v.length === 1 ? "" : "s"} to go.` : "")}
      onChange={(v) => { setScore(passwordStrength(v)); onChange?.(v); }}
      {...props}
    >
      <div className="uv-field-meter" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => <i key={n} style={n <= score ? { background: colour } : undefined} />)}
      </div>
    </Field>
  );
}

/* stands in for a request to your server */
const isFree = async (name: string) => {
  await new Promise((r) => setTimeout(r, 600));
  return ["admin", "marlowe", "studio"].includes(name.toLowerCase()) ? `@${name} is taken. Try ${name}-studio.` : "";
};

export default function FormFieldsExample() {
  const [done, setDone] = useState(false);
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); setDone(true); }}
      style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: "14px 22px", maxWidth: 660, padding: 28, borderRadius: 6, background: "#fff", color: "#14203a", font: '15px/1.4 "Helvetica Neue", Arial, sans-serif' }}
    >
      <h2 style={{ gridColumn: "1 / -1", margin: 0, fontSize: 22, fontWeight: 700 }}>Create your workspace</h2>
      <Field label="Work email" name="email" type="email" required placeholder="you@company.com" hint="We send the invite link here." check={(v) => (/^\S+@\S+\.\S{2,}$/.test(v) ? "" : "That doesn't look like an email address.")} />
      <Field label="Username" name="username" required prefix="@" hint="Letters, numbers and dashes." check={(v) => (/[^a-z0-9-]/i.test(v) ? "Use only letters, numbers and dashes." : isFree(v))} />
      <PasswordField label="Password" name="password" required />
      <Field label="Phone" name="phone" type="tel" aside="Optional" placeholder="100 555 0142" hint="Only for account recovery." check={(v) => (v.replace(/\D/g, "").length < 7 ? "That number looks too short." : "")} />
      <div style={{ gridColumn: "1 / -1" }}><Field label="What will you build?" name="bio" multiline maxLength={160} placeholder="A booking app for my studio" /></div>
      <button style={{ justifySelf: "start", height: 46, padding: "0 24px", border: 0, borderRadius: 6, background: "#2a4fc9", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }}>Create workspace</button>
      <p role="status" style={{ margin: 0, alignSelf: "center", color: "#17704a" }}>{done ? "Workspace created." : ""}</p>
    </form>
  );
}
