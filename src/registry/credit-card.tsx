"use client";

/**
 * Tilting credit card. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CreditCard number="4921••••••••7730" name="Layla Haddad" expiry="09/29" />
 *   <CardForm onSubmit={(card) => gateway.tokenize(card)} />
 *
 * The card leans toward the pointer and a click turns it over; the form turns it over for the
 * security code. Real card numbers belong in your payment provider's own fields, never in your
 * code or on your server: in a live checkout, put <CreditCard> beside those fields.
 */
import { useId, useLayoutEffect, useReducer, useRef, useState, type ComponentProps, type FormEvent, type PointerEvent, type ReactNode } from "react";

const css = `
.uv-ccard, .uv-ccard *, .uv-ccard *::before, .uv-ccard *::after, .uv-ccard-form, .uv-ccard-form * { box-sizing: border-box; }
.uv-ccard { position: relative; container-type: inline-size; width: 100%; max-width: 340px; aspect-ratio: 1.586; perspective: 1100px; color: #fff; }
/* 1em is 14px on a card 340px wide, and everything on it scales from that */
.uv-ccard-tilt { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateX(var(--_rx, 0deg)) rotateY(var(--_ry, 0deg)); transition: transform .7s cubic-bezier(.2, .8, .2, 1); font: 500 4.118cqi/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; }
.uv-ccard-tilt[data-track] { transition: transform .12s linear; }
.uv-ccard-flip { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .7s cubic-bezier(.2, .8, .2, 1); }
.uv-ccard-flip[data-flipped] { transform: rotateY(180deg); }
.uv-ccard-face { position: absolute; inset: 0; overflow: hidden; -webkit-backface-visibility: hidden; backface-visibility: hidden; border-radius: var(--uv-radius, 1.286em); background: radial-gradient(120% 140% at 0% 0%, var(--uv-accent, #6d5dfc) 0%, transparent 55%), radial-gradient(120% 140% at 100% 100%, #ff5c8a 0%, transparent 55%), linear-gradient(135deg, #20163f, #3a1846); box-shadow: 0 30px 60px -18px #000000b3, inset 0 0 0 1px #ffffff24; }
.uv-ccard-face::after { content: ""; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: overlay; background: radial-gradient(circle at var(--_mx, 30%) var(--_my, 20%), #ffffff8c, transparent 45%); }
.uv-ccard-front { display: flex; flex-direction: column; justify-content: space-between; padding: 1.571em 1.714em; }
.uv-ccard-row { display: flex; justify-content: space-between; align-items: center; gap: 1em; }
.uv-ccard-brand { font-size: 1.071em; font-weight: 750; letter-spacing: .02em; }
.uv-ccard-chip { position: relative; width: 3em; height: 2.286em; border-radius: .5em; background: linear-gradient(135deg, #f6e3a1, #c9a24a 60%, #f3d98b); box-shadow: inset 0 0 0 1px #0003; }
.uv-ccard-chip::before { content: ""; position: absolute; inset: .5em .857em; border: 1px solid #5a3c0a66; border-radius: .286em; }
.uv-ccard-num { font: 500 1.429em/1 ui-monospace, "SF Mono", Menlo, Consolas, monospace; letter-spacing: .12em; white-space: nowrap; text-shadow: 0 1px 2px #0006; }
.uv-ccard-num[data-long] { font-size: 1.15em; }
.uv-ccard-meta { display: flex; gap: 2em; min-width: 0; font-size: .929em; letter-spacing: .04em; }
.uv-ccard-meta div { flex: none; min-width: 0; }
.uv-ccard-meta div:first-child { flex: 0 1 auto; }
.uv-ccard-meta small { display: block; margin-bottom: .35em; font-size: .77em; letter-spacing: .12em; text-transform: uppercase; opacity: .85; }
.uv-ccard-meta bdi { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-ccard-mark { flex: none; display: flex; }
.uv-ccard-mark i { width: 2.143em; height: 2.143em; border-radius: 50%; background: #ff5f3a; opacity: .95; }
.uv-ccard-mark i + i { margin-left: -.857em; background: #ffb23a; mix-blend-mode: screen; }
.uv-ccard-back { transform: rotateY(180deg); }
.uv-ccard-back::after { background: radial-gradient(circle at calc(100% - var(--_mx, 30%)) var(--_my, 20%), #ffffff8c, transparent 45%); }
.uv-ccard-stripe { height: 3.143em; margin-top: 1.857em; background: #0b0b10; }
.uv-ccard-sig { display: flex; align-items: center; gap: .857em; margin: 1.571em 1.714em 0; }
.uv-ccard-sig i { flex: 1; height: 2.571em; border-radius: .286em; background: repeating-linear-gradient(-45deg, #fff, #fff 6px, #ece8ff 6px, #ece8ff 12px); }
.uv-ccard-sig span { padding: .6em .8em; border-radius: .286em; background: #fff; color: #20163f; font: 600 1.071em/1.2 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.uv-ccard-note { margin: 1.4em 2.18em 0; font-size: .786em; line-height: 1.5; opacity: .85; }
.uv-ccard > button { position: absolute; inset: 0; width: 100%; margin: 0; padding: 0; border: 0; border-radius: 18px; background: none; cursor: pointer; }
.uv-ccard > button:focus-visible { outline: 2px solid currentColor; outline-offset: 5px; }

.uv-ccard-form { --_a: var(--uv-accent, #6d5dfc); --_ink: var(--uv-ink, #fff); container-type: inline-size; color: var(--_ink); font: 15px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; }
.uv-ccard-form form { display: grid; gap: 28px; justify-items: center; align-items: center; margin: 0; padding: 28px 24px; border-radius: var(--uv-radius, 22px); background: var(--uv-surface, radial-gradient(80% 70% at 50% 40%, #1d1f2b, #0a0b10)); }
.uv-ccard-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; width: 100%; max-width: 340px; }
.uv-ccard-field { grid-column: 1 / -1; display: grid; align-content: start; gap: 6px; }
.uv-ccard-field[data-half] { grid-column: auto; }
.uv-ccard-field label { font-size: 14px; font-weight: 550; }
.uv-ccard-field input { width: 100%; height: 46px; margin: 0; padding: 0 13px; border: 1px solid color-mix(in srgb, var(--_ink) 45%, transparent); border-radius: 11px; background: color-mix(in srgb, var(--_ink) 7%, transparent); color: inherit; font: inherit; font-size: 16px; font-variant-numeric: tabular-nums; }
.uv-ccard-field input::placeholder { color: color-mix(in srgb, var(--_ink) 62%, transparent); opacity: 1; }
.uv-ccard-field input:focus-visible, .uv-ccard-go:focus-visible { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-ccard-field input[aria-invalid="true"] { border-color: #ff9c9c; }
.uv-ccard-fields p { margin: 0; color: #ffa8a8; font-size: 13.5px; }
.uv-ccard-fields p:empty { display: none; }
.uv-ccard-go { grid-column: 1 / -1; min-height: 48px; margin: 4px 0 0; padding: 0 18px; border: 0; border-radius: 11px; background: var(--_a); color: var(--uv-on, #fff); font: inherit; font-weight: 650; cursor: pointer; }
.uv-ccard-go:hover:not([aria-disabled="true"]) { filter: brightness(1.08); }
.uv-ccard-go[aria-disabled="true"] { cursor: default; }
.uv-ccard-fields > p { grid-column: 1 / -1; }
@container (min-width: 680px) { .uv-ccard-form form { grid-template-columns: 1fr 1fr; padding: 44px 36px; } }
@media (prefers-reduced-motion: reduce) { .uv-ccard-tilt, .uv-ccard-tilt[data-track], .uv-ccard-flip { transition: none; } }
`;

/* cards starting 34 or 37 have 15 digits in groups of 4, 6 and 5, and a four digit code */
const isAmex = (number: string) => /^3[47]/.test(number);

/** Spaces a card number the way it is printed on the card. */
export function groupNumber(number: string) {
  const n = number.replace(/\s/g, "");
  return (isAmex(n) ? [n.slice(0, 4), n.slice(4, 10), n.slice(10)] : n.match(/.{1,4}/g) ?? []).filter(Boolean).join(" ");
}

export function CreditCard({
  number = "", name = "", expiry = "", cvc = "", brand = "Nova", mark, note, flipped, onFlippedChange,
  holderLabel = "Card holder", expiryLabel = "Expires", flipLabel = "Show the back of the card",
}: {
  /** digits, with • for the ones you hide; missing ones are drawn as • */
  number?: string;
  name?: string;
  expiry?: string;
  cvc?: string;
  /** the name or logo at the top */
  brand?: ReactNode;
  /** the network's logo at the bottom */
  mark?: ReactNode;
  /** small print on the back */
  note?: ReactNode;
  /** leave out and the card keeps its own state */
  flipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  holderLabel?: string;
  expiryLabel?: string;
  flipLabel?: string;
}) {
  const tilt = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(false);
  const back = flipped ?? own;
  const digits = number.replace(/\s/g, "");

  /* measured on the outer box, which never moves: measuring the tilted card would make it shake */
  function lean(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect(), el = tilt.current!;
    const x = (e.clientX - box.left) / box.width, y = (e.clientY - box.top) / box.height;
    el.dataset.track = "";
    el.style.setProperty("--_ry", `${(x - 0.5) * 22}deg`);
    el.style.setProperty("--_rx", `${(0.5 - y) * 18}deg`);
    el.style.setProperty("--_mx", `${x * 100}%`);
    el.style.setProperty("--_my", `${y * 100}%`);
  }
  function settle() {
    delete tilt.current!.dataset.track;
    for (const v of ["--_rx", "--_ry", "--_mx", "--_my"]) tilt.current!.style.removeProperty(v);
  }

  return (
    <div className="uv-ccard" dir="ltr" onPointerMove={lean} onPointerLeave={settle}>
      <style href="uv-credit-card" precedence="medium">{css}</style>
      <div className="uv-ccard-tilt" ref={tilt}>
        <div className="uv-ccard-flip" data-flipped={back || undefined}>
          <div className="uv-ccard-face uv-ccard-front" aria-hidden={back}>
            <div className="uv-ccard-row"><span className="uv-ccard-brand">{brand}</span><span className="uv-ccard-chip" aria-hidden="true" /></div>
            <div className="uv-ccard-num" data-long={digits.length > 16 || undefined}>{groupNumber(digits.padEnd(isAmex(digits) ? 15 : 16, "•"))}</div>
            <div className="uv-ccard-row">
              <div className="uv-ccard-meta">
                <div><small>{holderLabel}</small><bdi>{name || "•••• ••••"}</bdi></div>
                <div><small>{expiryLabel}</small><bdi>{expiry || "••/••"}</bdi></div>
              </div>
              {mark ?? <span className="uv-ccard-mark" aria-hidden="true"><i /><i /></span>}
            </div>
          </div>
          <div className="uv-ccard-face uv-ccard-back" aria-hidden={!back}>
            <div className="uv-ccard-stripe" />
            <div className="uv-ccard-sig"><i /><span>{cvc || "•••"}</span></div>
            {note ? <p className="uv-ccard-note" dir="auto">{note}</p> : null}
          </div>
        </div>
      </div>
      {/* the press is kept from taking the focus, or leaving the security code field would turn the card first */}
      <button type="button" aria-label={flipLabel} aria-pressed={back} onMouseDown={(e) => e.preventDefault()} onClick={() => { setOwn(!back); onFlippedChange?.(!back); }} />
    </div>
  );
}

export type CardDetails = { number: string; name: string; month: number; year: number; cvc: string };
type Field = "number" | "name" | "expiry" | "cvc";

const TEXT = {
  number: "Card number", name: "Name on card", expiry: "Expiry date", expiryHint: "MM/YY", cvc: "Security code",
  submit: "Add card", busy: "Adding…", done: "Card added",
  badNumber: "Check the card number. A digit looks wrong or missing.", badName: "Enter the name on the card.",
  badExpiry: "Enter a month and year, like 09/29.", expired: "This card has expired.", badCvc: "Enter the {n} digits.",
};

/** The check digit every card number ends with: it catches a mistyped or swapped digit. */
function luhn(number: string) {
  const sum = [...number].reverse().reduce((s, c, i) => s + (i % 2 ? [0, 2, 4, 6, 8, 1, 3, 5, 7, 9][+c] : +c), 0);
  return number.length > 12 && sum % 10 === 0;
}
const slash = (mmyy: string) => (mmyy.length > 2 ? `${mmyy.slice(0, 2)}/${mmyy.slice(2)}` : mmyy);
/* "9" can only be 09, "1/" means 01, and autofill may send four digits for the year */
function readExpiry(digits: string, typed: string) {
  if (/^([2-9]|1\/)$/.test(typed)) return `0${digits}`;
  return digits.length === 6 && digits.slice(2, 4) === "20" ? digits.slice(0, 2) + digits.slice(4) : digits.slice(0, 4);
}

export function CardForm({ onSubmit, text, brand, mark, note }: {
  /** reject with an Error to show its message */
  onSubmit: (card: CardDetails) => Promise<unknown>;
  /** any of the words in the form, to translate or reword */
  text?: Partial<typeof TEXT>;
} & Pick<ComponentProps<typeof CreditCard>, "brand" | "mark" | "note">) {
  const id = useId(), t = { ...TEXT, ...text };
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvc: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [failed, setFailed] = useState("");
  const [back, setBack] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const codeLength = isAmex(card.number) ? 4 : 3;

  function check(field: Field, v = card[field]) {
    if (field === "number") return luhn(v) ? "" : t.badNumber;
    if (field === "name") return v.trim() ? "" : t.badName;
    if (field === "cvc") return v.length === codeLength ? "" : t.badCvc.replace("{n}", String(codeLength));
    const month = Number(v.slice(0, 2)), now = new Date();
    if (v.length !== 4 || month < 1 || month > 12) return t.badExpiry;
    return new Date(2000 + Number(v.slice(2)), month, 1) > now ? "" : t.expired; /* good until its month ends */
  }
  function change(field: Field, v: string) {
    if (state === "busy") return;
    setCard({ ...card, [field]: v });
    setState("idle");
    setFailed("");
    if (errors[field]) setErrors({ ...errors, [field]: check(field, v) });
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state !== "idle") return;
    const found = { number: check("number"), name: check("name"), expiry: check("expiry"), cvc: check("cvc") };
    setErrors(found);
    const first = (Object.keys(found) as Field[]).find((f) => found[f]);
    if (first) return (form.current!.elements.namedItem(first) as HTMLInputElement).focus();
    setState("busy");
    setFailed("");
    try {
      await onSubmit({ number: card.number, name: card.name.trim(), month: Number(card.expiry.slice(0, 2)), year: 2000 + Number(card.expiry.slice(2)), cvc: card.cvc });
      setState("done");
    } catch (err) {
      setFailed(err instanceof Error ? err.message : String(err));
      setState("idle");
    }
  }

  const field = (name: Field) => ({
    id: `${id}-${name}`, name, "aria-invalid": !!errors[name], "aria-describedby": `${id}-${name}-err`,
    onBlur: () => { if (card[name]) setErrors({ ...errors, [name]: check(name) }); },
  });
  const wrap = (name: Field, input: ReactNode, half?: boolean) => (
    <div className="uv-ccard-field" data-half={half || undefined}>
      <label htmlFor={`${id}-${name}`}>{t[name]}</label>
      {input}
      <p id={`${id}-${name}-err`}>{errors[name]}</p>
    </div>
  );
  return (
    <div className="uv-ccard-form">
      <form ref={form} noValidate onSubmit={submit}>
        <CreditCard number={card.number} name={card.name} expiry={slash(card.expiry)} cvc={card.cvc} brand={brand} mark={mark} note={note} flipped={back} onFlippedChange={setBack} />
        <div className="uv-ccard-fields">
          {wrap("number", <DigitsInput {...field("number")} autoComplete="cc-number" value={card.number} format={groupNumber} read={(d) => d.slice(0, isAmex(d) ? 15 : 19)} onDigits={(v) => change("number", v)} />)}
          {wrap("name", <input {...field("name")} autoComplete="cc-name" dir="auto" value={card.name} onChange={(e) => change("name", e.target.value)} />)}
          {wrap("expiry", <DigitsInput {...field("expiry")} autoComplete="cc-exp" placeholder={t.expiryHint} value={card.expiry} format={slash} read={readExpiry} onDigits={(v) => change("expiry", v)} />, true)}
          {wrap("cvc", <DigitsInput {...field("cvc")} autoComplete="cc-csc" value={card.cvc} format={String} read={(d) => d.slice(0, codeLength)} onDigits={(v) => change("cvc", v)} onFocus={() => setBack(true)} onBlur={() => { setBack(false); field("cvc").onBlur(); }} />, true)}
          <button type="submit" className="uv-ccard-go" aria-disabled={state !== "idle"}><span aria-live="polite">{state === "busy" ? t.busy : state === "done" ? t.done : t.submit}</span></button>
          <p role="alert">{failed}</p>
        </div>
      </form>
    </div>
  );
}

/** Groups digits as you type, and keeps the caret beside the digit you are editing. */
function DigitsInput({ value, format, read, onDigits, ...props }: Omit<ComponentProps<"input">, "value" | "onChange"> & {
  value: string;
  format: (digits: string) => string;
  read: (digits: string, typed: string) => string;
  onDigits: (digits: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null); /* how many digits sit before it */
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const shown = format(value);
  useLayoutEffect(() => {
    if (caret.current === null) return;
    let at = 0;
    for (let n = 0; n < caret.current && at < shown.length; at++) if (/\d/.test(shown[at])) n++;
    input.current!.setSelectionRange(at, at);
    caret.current = null;
  });
  return (
    <input
      {...props} ref={input} type="text" inputMode="numeric" dir="ltr" value={shown}
      onChange={(e) => {
        const typed = e.target.value, only = (s: string) => s.replace(/\D/g, "");
        let before = only(typed.slice(0, e.target.selectionStart ?? typed.length)).length, digits = only(typed);
        /* deleting the space takes the digit next to it, or the key would seem to do nothing */
        if (digits === value && typed.length < shown.length) {
          if ((e.nativeEvent as InputEvent).inputType !== "deleteContentForward") before = Math.max(0, before - 1);
          digits = digits.slice(0, before) + digits.slice(before + 1);
        }
        const next = read(digits, typed);
        caret.current = before === digits.length ? next.length : before;
        onDigits(next);
        redraw(); /* also when nothing changed, to put the caret back */
      }}
    />
  );
}

/* a sample: it saves nothing. 4242 4242 4242 4242 is a public test number, and one ending in 0002 is refused */
export default function CreditCardExample() {
  const add = async (card: CardDetails) => {
    await new Promise((done) => setTimeout(done, 700));
    if (card.number.endsWith("0002")) throw new Error("The bank refused this card. Try another one.");
  };
  return (
    <div style={{ maxWidth: 820, margin: "0 auto" }}>
      <CardForm onSubmit={add} note="This card is a design sample. Numbers are invented and will not work anywhere." />
    </div>
  );
}
