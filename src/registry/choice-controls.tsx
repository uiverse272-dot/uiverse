"use client";

/**
 * Choice controls. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <Checkbox checked={ok} onChange={setOk}>I agree</Checkbox>
 *   <Segmented label="Size" options={["S", "M", "L"]} value={size} onChange={setSize} />
 *
 * Native inputs sit underneath, so keyboards, forms and screen readers just work.
 * Set --uv-accent on any parent to recolour them.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const css = `
.uv-choice, .uv-choice * { box-sizing: border-box; }
.uv-choice { --_a: var(--uv-accent, #d6402b); --_ink: #33130b; --_soft: #82564a; --_line: #ecc4b2; margin: 0; padding: 0; border: 0; min-width: 0; font-size: 15px; line-height: 1.35; }
.uv-choice legend { padding: 0; margin-bottom: 9px; font-weight: 700; }
.uv-choice small { display: block; color: var(--_soft); font-size: 13px; }

.uv-seg { position: relative; display: grid; grid-template-columns: repeat(var(--n), 1fr); padding: 4px; border-radius: 13px; background: color-mix(in srgb, var(--_a) 14%, #fff); }
.uv-seg::before { content: ""; position: absolute; top: 4px; bottom: 4px; inset-inline-start: calc(4px + (100% - 8px) / var(--n) * var(--i)); width: calc((100% - 8px) / var(--n)); border-radius: 10px; background: var(--_ink); transition: inset-inline-start .28s cubic-bezier(.3, 1.3, .5, 1); }
.uv-seg label { position: relative; padding: 8px 4px; border-radius: 10px; text-align: center; cursor: pointer; transition: color .2s; }
.uv-seg input, .uv-cards input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.uv-seg label:has(:checked) { color: #fff; }
.uv-seg label:has(:focus-visible), .uv-cards label:has(:focus-visible) { outline: 2px solid var(--_ink); outline-offset: 3px; }

.uv-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 8px; }
.uv-cards label { position: relative; padding: 12px; border: 2px solid var(--_line); border-radius: 14px; cursor: pointer; transition: border-color .15s, background .15s, transform .15s; }
.uv-cards label:hover { transform: translateY(-2px); }
.uv-cards label:has(:checked) { border-color: var(--_a); background: color-mix(in srgb, var(--_a) 12%, #fff); }
.uv-cards b { display: block; }

.uv-tick { display: flex; align-items: center; gap: 11px; min-height: 32px; cursor: pointer; }
.uv-tick > span { flex: 1; min-width: 0; }
.uv-tick input { appearance: none; display: grid; place-items: center; flex: none; width: 21px; height: 21px; margin: 0; border: 2px solid var(--_ink); border-radius: 7px; background: none; cursor: pointer; transition: background .15s; }
.uv-tick input::before { content: ""; width: 11px; height: 6px; border: solid #fff; border-width: 0 0 2.5px 2.5px; transform: translateY(-1px) rotate(-45deg) scale(0); transition: transform .2s cubic-bezier(.3, 1.8, .5, 1); }
.uv-tick input:checked, .uv-tick input:indeterminate { background: var(--_a); border-color: var(--_a); }
.uv-tick input:checked::before { transform: translateY(-1px) rotate(-45deg) scale(1); }
.uv-tick input:indeterminate::before { height: 0; border-width: 0 0 2.5px; transform: none; }
.uv-tick input:focus-visible, .uv-switch input:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-kids { margin: 2px 0 0; margin-inline-start: 10px; padding-inline-start: 21px; border-inline-start: 2px solid var(--_line); }

.uv-switch { display: flex; align-items: center; gap: 14px; cursor: pointer; }
.uv-switch > span { flex: 1; }
.uv-switch input { appearance: none; position: relative; flex: none; width: 46px; height: 28px; margin: 0; border-radius: 14px; background: #dba995; cursor: pointer; transition: background .2s; }
.uv-switch input::before { content: ""; position: absolute; top: 4px; inset-inline-start: 4px; width: 20px; height: 20px; border-radius: 10px; background: #fff; transition: inset-inline-start .25s cubic-bezier(.3, 1.3, .5, 1); }
.uv-switch input:checked { background: var(--_a); }
.uv-switch input:checked::before { inset-inline-start: 22px; }

.uv-step { display: inline-flex; width: max-content; align-items: center; overflow: hidden; border: 2px solid var(--_ink); border-radius: 13px; }
.uv-step button { width: 40px; height: 36px; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; font-size: 20px; line-height: 1; cursor: pointer; }
.uv-step button:hover:not(:disabled) { background: var(--_ink); color: #fff; }
.uv-step button:disabled { opacity: .3; cursor: default; }
.uv-step button:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
.uv-step output { min-width: 34px; text-align: center; font-weight: 700; font-variant-numeric: tabular-nums; }
@media (prefers-reduced-motion: reduce) { .uv-choice *, .uv-choice *::before { transition: none !important; } }
`;
const Style = () => <style href="uv-choice-controls" precedence="medium">{css}</style>;

type Toggle = { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode; name?: string; disabled?: boolean };

export function Checkbox({ checked, onChange, children, indeterminate = false, ...props }: Toggle & { indeterminate?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  /* "half ticked" has no attribute: it can only be set on the element */
  useEffect(() => { if (input.current) input.current.indeterminate = indeterminate; }, [indeterminate]);
  return (
    <label className="uv-choice uv-tick">
      <Style />
      <input ref={input} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} {...props} />
      <span>{children}</span>
    </label>
  );
}

/** A parent checkbox over a list: ticked, empty or half way, from what is picked below it. */
export function CheckboxTree({ label, options, value, onChange }: { label: string; options: string[]; value: string[]; onChange: (value: string[]) => void }) {
  const all = value.length === options.length;
  return (
    <div className="uv-choice" role="group" aria-label={label}>
      <Checkbox checked={all} indeterminate={!all && value.length > 0} onChange={() => onChange(all ? [] : options)}>
        <b>{label}</b> ({value.length} of {options.length})
      </Checkbox>
      <div className="uv-kids">
        {options.map((o) => (
          <Checkbox key={o} checked={value.includes(o)} onChange={(on) => onChange(options.filter((x) => (x === o ? on : value.includes(x))))}>{o}</Checkbox>
        ))}
      </div>
    </div>
  );
}

export function Switch({ checked, onChange, children, hint, ...props }: Toggle & { hint?: ReactNode }) {
  return (
    <label className="uv-choice uv-switch">
      <Style />
      <span>{children}{hint ? <small>{hint}</small> : null}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} {...props} />
    </label>
  );
}

type One<T extends string> = { label: string; value: T; onChange: (value: T) => void };

export function Segmented<T extends string>({ label, options, value, onChange }: One<T> & { options: readonly T[] }) {
  const name = useId();
  return (
    <fieldset className="uv-choice">
      <Style />
      <legend>{label}</legend>
      <div className="uv-seg" style={{ "--n": options.length, "--i": options.indexOf(value) } as React.CSSProperties}>
        {options.map((o) => (
          <label key={o}><input type="radio" name={name} checked={o === value} onChange={() => onChange(o)} />{o}</label>
        ))}
      </div>
    </fieldset>
  );
}

export function RadioCards<T extends string>({ label, options, value, onChange }: One<T> & { options: readonly { value: T; hint?: ReactNode; art?: ReactNode }[] }) {
  const name = useId();
  return (
    <fieldset className="uv-choice">
      <Style />
      <legend>{label}</legend>
      <div className="uv-cards">
        {options.map((o) => (
          <label key={o.value}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.art}<b>{o.value}</b><small>{o.hint}</small>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Stepper({ value, onChange, min = 0, max = Infinity, label }: { value: number; onChange: (value: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="uv-choice uv-step" role="group" aria-label={label}>
      <Style />
      <button type="button" aria-label="One fewer" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
      <output>{value}</output>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

const toppings = ["Soft egg", "Sesame", "Crispy onion", "Pickles", "Tofu"];

export default function ChoiceControlsExample() {
  const [size, setSize] = useState<"Small" | "Regular" | "To share">("Regular");
  const [base, setBase] = useState("Noodles");
  const [picked, setPicked] = useState(["Soft egg", "Sesame", "Pickles"]);
  const [hot, setHot] = useState(false);
  const [bowls, setBowls] = useState(1);
  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 420, padding: 24, borderRadius: 22, background: "#fff8f3", color: "#33130b", font: '15px/1.35 "Trebuchet MS", "Avenir Next", system-ui, sans-serif' }}>
      <Segmented label="Size" options={["Small", "Regular", "To share"] as const} value={size} onChange={setSize} />
      <RadioCards label="Base" value={base} onChange={setBase} options={[{ value: "Noodles", hint: "Hand cut" }, { value: "Rice", hint: "Jasmine" }, { value: "Greens", hint: "+1.50" }]} />
      <CheckboxTree label="All toppings" options={toppings} value={picked} onChange={setPicked} />
      <Switch checked={hot} onChange={setHot} hint={hot ? "Chilli oil and fresh bird's eye." : "Mild. No chilli oil."}>Extra hot</Switch>
      <Stepper label="Bowls" value={bowls} onChange={setBowls} min={1} max={9} />
    </div>
  );
}
