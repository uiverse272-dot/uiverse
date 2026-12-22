"use client";

/**
 * One-time code input. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <OtpInput label="6-digit code" onComplete={async (code) => (await verify(code)) || "That code didn't match."} />
 *
 * One real input drawn as boxes, so paste, autofill from a text message and screen readers just
 * work. `onComplete` returns true when the code is right, or the message to show; a wrong code
 * shakes and clears.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-otp { --_a: var(--uv-accent, #1d1b16); display: inline-grid; grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 14px; max-width: 100%; font: 14px/1.4 ui-sans-serif, system-ui, sans-serif; color: #1d1b16; }
.uv-otp > div { position: relative; direction: ltr; max-width: 100%; }
.uv-otp input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; opacity: 0; font-size: 16px; cursor: text; }
.uv-otp-slots { display: flex; gap: clamp(5px, 2cqi, 10px); }
.uv-otp-slots span { position: relative; box-sizing: border-box; display: grid; place-items: center; width: min(50px, 11vw); height: 60px; min-width: 0; flex-shrink: 1; border: 1.5px solid #d3cdc0; border-radius: 12px; background: #fff; font: 600 24px ui-monospace, "SF Mono", Menlo, monospace; transition: border-color .15s, box-shadow .15s; }
.uv-otp-slots [data-half] { margin-left: 14px; }
.uv-otp-slots [data-half]::before { content: ""; position: absolute; left: -17px; width: 8px; height: 2px; border-radius: 2px; background: #cfc9bc; }
.uv-otp-slots b { font-weight: inherit; animation: uv-otp-pop .18s ease-out; }
.uv-otp input:focus + .uv-otp-slots [data-at] { border-color: var(--_a); box-shadow: 0 0 0 4px color-mix(in srgb, var(--_a) 14%, transparent); }
.uv-otp input:focus + .uv-otp-slots [data-at]:empty::after { content: ""; width: 2px; height: 24px; background: var(--_a); animation: uv-otp-blink 1s steps(1) infinite; }
.uv-otp[data-state="ok"] span { border-color: #16a34a; background: #f0fdf4; color: #15803d; animation: uv-otp-wave .5s calc(var(--i) * 50ms) ease-out both; }
.uv-otp[data-state="bad"] .uv-otp-slots { animation: uv-otp-shake .4s; }
.uv-otp[data-state="bad"] span { border-color: #dc2626; color: #dc2626; }
.uv-otp p { min-height: 20px; margin: 0; font-size: 13px; color: #6d685f; }
.uv-otp[data-state="ok"] p { color: #15803d; }
.uv-otp[data-error] p { color: #c81e1e; }
@keyframes uv-otp-blink { 50% { opacity: 0; } }
@keyframes uv-otp-pop { 50% { transform: scale(1.12); } }
@keyframes uv-otp-wave { 40% { transform: translateY(-6px); } }
@keyframes uv-otp-shake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
@media (prefers-reduced-motion: reduce) { .uv-otp * { animation: none !important; transition: none !important; } }
`;

export function OtpInput({
  onComplete, label, length = 6, hint = "", success = "Verified.", autoFocus,
}: {
  onComplete: (code: string) => true | string | Promise<true | string>;
  label: string;
  length?: number;
  hint?: string;
  success?: string;
  autoFocus?: boolean;
}) {
  const id = useId();
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "bad">("idle");
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function change(raw: string) {
    if (state !== "idle") return;
    const next = raw.replace(/\D/g, "").slice(0, length);
    setCode(next);
    if (next) setError("");
    if (next.length < length) return;
    setState("busy");
    const answer = await onComplete(next);
    if (answer === true) return setState("ok");
    setError(answer);
    setState("bad");
    timer.current = setTimeout(() => { setCode(""); setState("idle"); }, 700);
  }
  return (
    <div className="uv-otp" data-state={state} data-error={error ? "" : undefined}>
      <style href="uv-otp-input" precedence="medium">{css}</style>
      <div>
        <input inputMode="numeric" autoComplete="one-time-code" aria-label={label} aria-describedby={id} aria-invalid={error !== ""} autoFocus={autoFocus} value={code} onChange={(e) => change(e.target.value)} />
        <div className="uv-otp-slots" aria-hidden="true">
          {Array.from({ length }, (_, i) => (
            <span key={i} data-at={i === Math.min(code.length, length - 1) || undefined} data-half={(length % 2 === 0 && i === length / 2) || undefined} style={{ "--i": i } as React.CSSProperties}>{code[i] ? <b>{code[i]}</b> : null}</span>
          ))}
        </div>
      </div>
      <p id={id} role="status">{state === "ok" ? success : error || hint}</p>
    </div>
  );
}

export default function OtpInputExample() {
  return (
    <div style={{ display: "grid", justifyItems: "center", padding: "36px 12px", borderRadius: 16, background: "#fbfaf8", color: "#1d1b16", textAlign: "center", font: "14px/1.4 ui-sans-serif, system-ui, sans-serif" }}>
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 650 }}>Check your phone</h2>
      <p style={{ margin: "6px 0 26px", color: "#6d685f" }}>We sent you a 6-digit code.</p>
      <OtpInput
        label="6-digit code" hint="Hint: the code is 482190" success="Verified. Signing you in…"
        onComplete={async (code) => { await new Promise((r) => setTimeout(r, 300)); return code === "482190" || "That code didn't match. Try again."; }}
      />
    </div>
  );
}
