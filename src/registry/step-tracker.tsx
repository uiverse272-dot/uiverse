"use client";

/**
 * Stepper and progress tracker. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Steps label="Checkout" steps={["Basket", "Address", "Payment"]} at={1} onChange={go} />
 *   <DotSteps steps={3} at={0} onChange={go} />
 *   <Timeline label="Delivery" events={[{ title: "Packed", note: "11:40 am" }]} at={0} />
 *
 * `at` counts from 0. Finished steps can be clicked to go back; pass `failed` for an error state.
 */
import { useState } from "react";

const css = `
.uv-steps { --_a: var(--uv-accent, #0b7a70); --_bad: #b83a1b; --_line: #c4d8d5; --_soft: #4d6d6b; margin: 0; padding: 0; list-style: none; font-size: 14px; line-height: 1.4; }
.uv-steps, .uv-steps * { box-sizing: border-box; }
.uv-steps button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-steps button:disabled { cursor: default; color: inherit; }
.uv-steps button:focus-visible { outline: 2px solid var(--_a); outline-offset: 4px; border-radius: 6px; }

.uv-steps-row { display: flex; }
.uv-steps-row li { position: relative; flex: 1; min-width: 0; }
.uv-steps-row li:last-child { flex: none; }
/* the line between two steps belongs to the first one */
.uv-steps-row li:not(:last-child)::after { content: ""; position: absolute; top: 17px; inset-inline: 44px 8px; height: 3px; border-radius: 2px; background: linear-gradient(var(--_a) 0 0) 0 0 / 0 100% no-repeat var(--_line); transition: background-size .5s cubic-bezier(.4, 0, .2, 1); }
.uv-steps-row li:dir(rtl)::after { background-position: 100% 0; }
.uv-steps-row li[data-state="done"]::after { background-size: 100% 100%; }
.uv-steps-row button { display: grid; gap: 7px; justify-items: start; text-align: start; white-space: nowrap; }
.uv-steps-row i { display: grid; place-items: center; width: 36px; height: 36px; border: 3px solid var(--_line); border-radius: 50%; color: var(--_soft); font-style: normal; font-weight: 700; transition: background .3s, border-color .3s, color .3s; }
.uv-steps-row span { font-size: 13px; font-weight: 700; }
.uv-steps-row [data-state="now"] i { border-color: var(--_a); color: var(--_a); box-shadow: 0 0 0 5px color-mix(in srgb, var(--_a) 13%, transparent); }
.uv-steps-row [data-state="done"] i { border-color: var(--_a); background: var(--_a); color: #fff; }
.uv-steps-row [data-state="bad"] i { border-color: var(--_bad); background: var(--_bad); color: #fff; box-shadow: 0 0 0 5px #b83a1b22; }
.uv-steps-row [data-state="bad"] span { color: var(--_bad); }
@media (max-width: 560px) { .uv-steps-row li:not([data-state="now"], [data-state="bad"]) span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }

.uv-steps-dots { display: flex; align-items: center; gap: 8px; }
.uv-steps-dots button { position: relative; width: 10px; height: 24px; transition: width .3s cubic-bezier(.3, 1.3, .5, 1); }
.uv-steps-dots button::before { content: ""; position: absolute; inset: 7px 0; border-radius: 5px; background: var(--_line); transition: background .3s; }
.uv-steps-dots [data-state="done"]::before { background: color-mix(in srgb, var(--_a) 50%, var(--_line)); }
.uv-steps-dots [data-state="now"] { width: 34px; }
.uv-steps-dots [data-state="now"]::before { background: var(--_a); }

.uv-steps-time li { position: relative; padding: 0 0 18px; padding-inline-start: 28px; color: var(--_soft); transition: color .3s; }
.uv-steps-time li:last-child { padding-bottom: 0; }
.uv-steps-time li::before { content: ""; position: absolute; inset-inline-start: 0; top: 3px; width: 13px; height: 13px; border-radius: 50%; background: var(--_line); transition: background .3s; }
.uv-steps-time li:not(:last-child)::after { content: ""; position: absolute; inset-inline-start: 5px; top: 20px; bottom: 1px; width: 3px; border-radius: 2px; background: linear-gradient(var(--_a) 0 0) 0 0 / 100% 0 no-repeat var(--_line); transition: background-size .8s; }
.uv-steps-time li[data-state="done"]::after { background-size: 100% 100%; }
.uv-steps-time [data-state="done"]::before, .uv-steps-time [data-state="now"]::before { background: var(--_a); }
.uv-steps-time [data-state="now"]::before { animation: uv-steps-ping 1.8s infinite; }
@keyframes uv-steps-ping { from { box-shadow: 0 0 0 0 #0b7a7070; } to { box-shadow: 0 0 0 11px #0b7a7000; } }
.uv-steps-time b { display: block; }
.uv-steps-time [data-state="done"] b, .uv-steps-time [data-state="now"] b { color: #0f2f2e; }
.uv-steps-time span { font-size: 13px; }
@media (prefers-reduced-motion: reduce) { .uv-steps *, .uv-steps *::before, .uv-steps *::after { animation: none !important; transition: none !important; } }
`;
const Style = () => <style href="uv-step-tracker" precedence="medium">{css}</style>;
const stateOf = (i: number, at: number) => (i < at ? "done" : i === at ? "now" : "next");

export function Steps({ steps, at, onChange, failed, label }: { steps: string[]; at: number; onChange?: (at: number) => void; failed?: boolean; label: string }) {
  return (
    <>
      <Style />
      <ol className="uv-steps uv-steps-row" aria-label={label}>
        {steps.map((s, i) => {
          const state = failed && i === at ? "bad" : stateOf(i, at);
          return (
            <li key={s} data-state={state}>
              <button type="button" disabled={i > at || !onChange} aria-current={i === at ? "step" : undefined} onClick={() => onChange?.(i)}>
                <i aria-hidden="true">{state === "done" ? "✓" : state === "bad" ? "!" : i + 1}</i>
                <span>{s}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function DotSteps({ steps, at, onChange }: { steps: number; at: number; onChange: (at: number) => void }) {
  return (
    <div className="uv-steps uv-steps-dots" role="group" aria-label="Progress">
      <Style />
      {Array.from({ length: steps }, (_, i) => (
        <button key={i} type="button" data-state={stateOf(i, at)} aria-label={`Step ${i + 1} of ${steps}`} aria-current={i === at ? "step" : undefined} onClick={() => onChange(i)} />
      ))}
    </div>
  );
}

/** Set `at` to `events.length` once everything has happened. */
export function Timeline({ events, at, label }: { events: { title: string; note?: string }[]; at: number; label: string }) {
  return (
    <>
      <Style />
      <ol className="uv-steps uv-steps-time" aria-label={label}>
        {events.map((e, i) => <li key={e.title} data-state={stateOf(i, at)} aria-current={i === at ? "step" : undefined}><b>{e.title}</b><span>{e.note}</span></li>)}
      </ol>
    </>
  );
}

const pages = [
  ["Basket", "Check your basket", "Two lamps and a spare bulb. Free returns for 30 days."],
  ["Address", "Where should it go?", "We deliver on weekdays, between 8 am and 6 pm."],
  ["Payment", "Choose how to pay", "Nothing is charged until we pack your order."],
  ["Done", "Order placed", "We sent a receipt. The timeline shows where it is."],
];

export default function StepTrackerExample() {
  const [at, setAt] = useState(1);
  const last = at === pages.length - 1;
  const button = { height: 40, padding: "0 18px", border: 0, borderRadius: 20, background: "#0b7a70", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" } as const;
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 720, padding: 26, borderRadius: 18, background: "#fbfefd", color: "#0f2f2e", font: "14px/1.4 Verdana, system-ui, sans-serif" }}>
      <Steps label="Checkout" steps={pages.map((p) => p[0])} at={at} onChange={setAt} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 32 }}>
        <div style={{ flex: "1 1 260px" }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>{pages[at][1]}</h2>
          <p style={{ margin: "6px 0 18px" }}>{pages[at][2]}</p>
          <button type="button" style={button} onClick={() => setAt(last ? 0 : at + 1)}>{last ? "Start over" : "Next"}</button>
          <div style={{ marginTop: 22 }}><DotSteps steps={pages.length} at={at} onChange={setAt} /></div>
        </div>
        <Timeline label="Delivery" at={2} events={[{ title: "Order received", note: "9:12 am" }, { title: "Packed", note: "11:40 am" }, { title: "On the van", note: "2:05 pm" }, { title: "At your door", note: "3:30 pm" }]} />
      </div>
    </div>
  );
}
