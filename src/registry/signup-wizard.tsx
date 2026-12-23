"use client";

/**
 * Signup wizard. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SignupWizard host="paperline.app" works={works} plans={plans} checkAddress={isFree} onSubmit={(signup) => createAccount(signup)} />
 *
 * Enter goes on, Back keeps the answers, and a finished step can be opened again from the bar on top.
 * Beside the form, a sample invoice fills in with each answer. If `onSubmit` rejects, its message is
 * shown and nothing is lost. Check the address again on your server: someone may take it meanwhile.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const css = `
.uv-wiz { --_a: var(--uv-accent, #1b1a17); --_on: var(--uv-on, #f5f2ea); --_bg: var(--uv-surface, #f5f2ea); --_ink: var(--uv-ink, #1b1a17); --_r: var(--uv-radius, 8px); --_soft: #67635a; --_line: #c3bcac; --_card: #fbf9f4; --_ok: #2c6e43; --_bad: #b0341d; --_serif: "Iowan Old Style", Palatino, Georgia, serif; container-type: inline-size; color: var(--_ink); font: 15px/1.5 system-ui, "Segoe UI", Roboto, sans-serif; font-variant-numeric: tabular-nums; }
.uv-wiz, .uv-wiz * { box-sizing: border-box; }
.uv-wiz :where(h2, p, ol, ul, fieldset, legend, button, input) { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; }
.uv-wiz :where(ol, ul) { list-style: none; }
.uv-wiz :where(button) { cursor: pointer; }
.uv-wiz a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.uv-wiz svg { flex: none; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-wiz :focus-visible, .uv-wiz label:has(> :focus-visible) { outline: 2px solid var(--_ink); outline-offset: 2px; }
.uv-wiz-in { display: grid; grid-template-columns: minmax(0, 500px) minmax(0, 1fr); min-height: 680px; background: var(--_bg); }
.uv-wiz form { display: flex; flex-direction: column; padding: 28px 40px 24px; }
.uv-wiz-bar { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }
.uv-wiz-bar button { width: 100%; min-height: 36px; border-top: 3px solid #dcd6c8; border-radius: 2px; color: var(--_soft); font-size: 12.5px; text-align: start; transition: border-color .3s; }
.uv-wiz-bar button:disabled { cursor: default; }
.uv-wiz-bar button:is([data-done], [aria-current]) { border-color: var(--_ink); color: var(--_ink); }
.uv-wiz-bar button[aria-current] { font-weight: 600; }
.uv-wiz-step { flex: 1; display: grid; gap: 18px; align-content: start; padding: 32px 0 24px; --_x: 28px; animation: uv-wiz-step .26s cubic-bezier(.2, .8, .2, 1); }
.uv-wiz-step[data-back], .uv-wiz-step:dir(rtl) { --_x: -28px; }
.uv-wiz-step[data-back]:dir(rtl) { --_x: 28px; }
@keyframes uv-wiz-step { from { opacity: 0; transform: translateX(var(--_x)); } }
.uv-wiz-step h2 { font: 500 30px/1.15 var(--_serif); letter-spacing: -.015em; text-wrap: balance; outline: 0; }
.uv-wiz-lede { margin-top: -10px; margin-bottom: 6px; color: var(--_soft); }
.uv-wiz-label { display: block; margin-bottom: 6px; font-size: 13px; font-weight: 600; }
.uv-wiz-box { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 46px; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_card); cursor: text; transition: border-color .15s; }
.uv-wiz-box:focus-within { border-color: var(--_ink); box-shadow: 0 0 0 3px #1b1a1714; }
.uv-wiz-box[data-bad] { border-color: var(--_bad); }
.uv-wiz-box input { flex: 1; min-width: 0; height: 44px; padding: 0 12px; }
.uv-wiz .uv-wiz-box input:focus { outline: 0; }
.uv-wiz-box input::placeholder { color: var(--_soft); opacity: 1; }
.uv-wiz-box > span { padding-inline-start: 12px; color: var(--_soft); font: 14px ui-monospace, Menlo, monospace; }
.uv-wiz-box > span + input { padding-inline-start: 0; margin-inline-start: -6px; font: 14px ui-monospace, Menlo, monospace; }
.uv-wiz-box > button { display: grid; place-items: center; width: 44px; height: 44px; color: var(--_soft); border-radius: var(--_r); }
.uv-wiz-box > button[aria-pressed="true"] { color: var(--_ink); }
.uv-wiz-say { min-height: 19px; margin-top: 6px; color: var(--_soft); font-size: 13px; line-height: 19px; }
.uv-wiz-say[data-tone="ok"] { color: var(--_ok); }
.uv-wiz-say[data-tone="bad"] { color: var(--_bad); }
.uv-wiz-say button { min-height: 28px; margin: 6px 6px 0 0; padding: 0 9px; border: 1px solid var(--_line); border-radius: 6px; background: var(--_card); color: var(--_ink); font: 12.5px ui-monospace, Menlo, monospace; }
.uv-wiz-meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-top: 10px; }
.uv-wiz-meter i { height: 4px; border-radius: 2px; background: #dcd6c8; transition: background .2s; }
.uv-wiz-meter i[data-on] { background: var(--_c); }
.uv-wiz-rules { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 4px 16px; margin-top: 8px; color: var(--_soft); font-size: 13px; }
.uv-wiz-rules li { display: flex; align-items: center; gap: 7px; }
.uv-wiz-rules svg { width: 15px; height: 15px; padding: 2px; border: 1.5px solid var(--_line); border-radius: 50%; stroke: none; stroke-width: 4; }
.uv-wiz-rules [data-met] { color: var(--_ink); }
.uv-wiz-rules [data-met] svg { border-color: var(--_ok); background: var(--_ok); stroke: #fff; }
.uv-wiz-pick { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
.uv-wiz-plans { display: grid; gap: 8px; }
.uv-wiz-tile { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 0 8px; min-height: 46px; padding: 0 10px; border: 1px solid var(--_line); border-radius: var(--_r); background: var(--_card); font-size: 13.5px; line-height: 1.25; cursor: pointer; transition: border-color .15s; }
.uv-wiz-tile:hover { border-color: var(--_ink); }
.uv-wiz-tile:has(:checked) { border-color: var(--_ink); background: #fff; font-weight: 600; box-shadow: inset 0 0 0 1px var(--_ink); }
.uv-wiz-tile > svg { color: var(--_soft); }
.uv-wiz label > input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.uv-wiz-plans .uv-wiz-tile { display: grid; grid-template-columns: 1fr auto; padding: 14px 16px; font-weight: 400; }
.uv-wiz-plans b { font-size: 15px; font-weight: 600; }
.uv-wiz-plans small { color: var(--_soft); font-size: 13px; }
.uv-wiz-plans b small { margin-inline-start: 8px; color: var(--_ok); font-size: 12px; }
.uv-wiz-plans > .uv-wiz-tile > :nth-child(odd) { text-align: end; }
.uv-wiz-plans strong { font: 500 22px/1.1 var(--_serif); }
.uv-wiz-cycle { display: flex; justify-self: start; padding: 3px; border: 1px solid #dcd6c8; border-radius: 9px; }
.uv-wiz-cycle label { position: relative; display: grid; align-items: center; min-height: 34px; padding: 0 14px; border-radius: 6px; color: var(--_soft); font-size: 13px; font-weight: 600; cursor: pointer; }
.uv-wiz-cycle label:has(:checked) { background: var(--_a); color: var(--_on); }
.uv-wiz-dots { display: flex; flex-wrap: wrap; gap: 10px; }
.uv-wiz-dots label { position: relative; width: 28px; height: 28px; border-radius: 50%; background: var(--_c); }
.uv-wiz-dots label:has(:checked) { box-shadow: 0 0 0 2px var(--_bg), 0 0 0 4px var(--_ink); }
.uv-wiz-chips { padding: 6px; }
.uv-wiz-chips input { flex: 1 1 150px; height: 32px; padding: 0 6px; }
.uv-wiz-chip { display: flex; align-items: center; gap: 6px; max-width: 100%; height: 32px; padding: 0 3px; border-radius: 6px; background: #ece8de; font-size: 13px; }
.uv-wiz-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-wiz-chip button { display: grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 4px; color: var(--_soft); }
.uv-wiz-chip button:hover { color: var(--_ink); }
.uv-wiz-chip svg { width: 14px; }
.uv-wiz-chip[data-bad] { background: #f8e6df; color: var(--_bad); }
.uv-wiz-face { flex: none; display: grid; place-items: center; width: 26px; height: 26px; border-radius: 5px; background: var(--_c, #3d4248); color: #fff; font-size: 10.5px; font-weight: 700; font-style: normal; }
.uv-wiz-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 16px; border-top: 1px solid #dcd6c8; }
.uv-wiz-foot > p { flex-basis: 100%; color: var(--_bad); }
.uv-wiz-foot button { min-height: 44px; padding: 0 16px; border-radius: var(--_r); font-size: 14.5px; font-weight: 600; }
.uv-wiz-foot button[type="submit"] { margin-inline-start: auto; background: var(--_a); color: var(--_on); }
.uv-wiz-foot button[aria-busy="true"] { opacity: .75; cursor: progress; }
.uv-wiz-see { display: grid; align-items: center; padding: 40px; background: #1f2320; }
.uv-wiz-win { width: 100%; max-width: 540px; margin: 0 auto; overflow: hidden; border-radius: 10px; background: #fff; color: #1b1a17; box-shadow: 0 18px 40px -18px #0000008c; }
.uv-wiz-win > div { display: flex; align-items: center; gap: 11px; padding: 12px 16px; background: #faf8f3; }
.uv-wiz-win :is(b, small, span) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-wiz-win b { display: block; font-weight: 600; font-size: 14px; }
.uv-wiz-win small { display: block; color: #67635a; font-size: 12.5px; }
.uv-wiz-win b:empty, .uv-wiz-win small:empty, .uv-wiz-win td:empty::after { width: 120px; max-width: 100%; height: 10px; margin: 5px 0; border-radius: 3px; background: #ece8de; }
.uv-wiz-win td:empty::after { content: ""; display: inline-block; width: 70%; margin: 2px 0; }
.uv-wiz-logo { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 7px; background: var(--_c); color: #fff; font: 600 16px/1 var(--_serif); transition: background .25s; }
.uv-wiz-tag { flex: none; padding: 2px 7px; border: 1px solid #ddd7ca; border-radius: 5px; font-size: 11.5px; font-weight: 600; }
.uv-wiz-inv { margin: 14px 16px 16px; padding: 20px 24px; border-radius: 4px; border-top: 3px solid var(--_c); box-shadow: 0 0 0 1px #ebe7de; font-size: 12.5px; transition: border-color .25s; }
.uv-wiz-inv h3 { margin: 0; font: 500 22px/1.1 var(--_serif); }
.uv-wiz-two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 18px 0; }
.uv-wiz-two > div { min-width: 0; }
.uv-wiz-inv table { width: 100%; border-collapse: collapse; animation: uv-wiz-fill .3s; }
@keyframes uv-wiz-fill { from { opacity: 0; } }
.uv-wiz-inv :is(td, th) { height: 36px; padding: 0; border-bottom: 1px solid #f1eee7; text-align: end; font-weight: 400; }
.uv-wiz-inv :is(td, th):first-child { width: 60%; text-align: start; }
.uv-wiz-inv th { color: #67635a; }
.uv-wiz-sum { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 16px; }
.uv-wiz-sum strong { font: 600 19px var(--_serif); color: var(--_c); }
.uv-wiz-sum span { padding: 7px 12px; border-radius: 6px; background: var(--_c); color: #fff; font-weight: 600; transition: background .25s; }
@container (max-width: 860px) { .uv-wiz-in { grid-template-columns: minmax(0, 1fr); min-height: 0; } .uv-wiz-see { order: -1; padding: 12px; } .uv-wiz-inv { display: none; } .uv-wiz form { padding: 20px 16px; } .uv-wiz-step h2 { font-size: 26px; } .uv-wiz-step { padding-top: 22px; } }
@media (prefers-reduced-motion: reduce) { .uv-wiz * { animation: none !important; transition: none !important; } }
`;

export type Work = { id: string; name: string; /** the d of a 24px outline icon */ icon?: string; /** the plan marked as a good fit */ plan: string; /** the sample invoice: who it is for and [what, how many, price of one] */ client: string; place: string; items: [string, number, number][] };
/** prices are a month; `yearly` is the monthly price when paid by the year */
export type Plan = { id: string; name: string; about: string; monthly: number; yearly: number; /** people who can be invited */ seats: number };
export type Signup = { email: string; password: string; name: string; address: string; colour: string; work: string; plan: string; yearly: boolean; invites: string[] };

const accents: [name: string, colour: string][] = [["Vermilion", "#c4452b"], ["Ink blue", "#2b54c0"], ["Moss", "#4a7639"], ["Plum", "#7b3f74"], ["Ochre", "#93601a"], ["Graphite", "#3d4248"]];
const intros: [step: string, title: string, note: string][] = [
  ["Account", "Start sending invoices in five minutes", "Free for 14 days. No card until you decide to stay."],
  ["Workspace", "Name your workspace", "It's what clients see at the top of every invoice."],
  ["Plan", "Pick a plan for after your trial", "You can change it any time."],
  ["Team", "Bring in the people you work with", "A business partner, your accountant. You can also do this later."],
];
const rules: [label: string, missing: string, test: RegExp][] = [["10 or more characters", "more characters", /.{10}/], ["Upper and lower case", "a capital and a small letter", /[a-z].*[A-Z]|[A-Z].*[a-z]/], ["A number", "a number", /\d/], ["A symbol, like ! or #", "a symbol", /[^\p{L}\p{N}\s]/u]];
const verdicts = [["Choose a password", "#dcd6c8"], ["Too weak", "#b0341d"], ["Weak", "#c0701b"], ["Good", "#6f8f2e"], ["Strong", "#2c6e43"]];

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
export const toAddress = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-/, "").slice(0, 30);
const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));
const initials = (email: string) => email.slice(0, 2).toUpperCase();
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

type Check = { address: string; free?: boolean; suggestions?: string[]; error?: string };

export function SignupWizard({ host, works, plans, checkAddress, onSubmit, colours = accents, steps = intros, start, terms, children, currency = "USD", locale = "en-US" }: {
  /** the address comes after it: paperline.app/fieldnotes */
  host: string;
  works: Work[];
  plans: Plan[];
  /** called when typing stops */
  checkAddress: (address: string, signal?: AbortSignal) => Promise<{ free: boolean; suggestions?: string[] }>;
  /** makes the account; a rejection is shown beside the button */
  onSubmit: (signup: Signup) => Promise<unknown>;
  colours?: [name: string, colour: string][];
  /** the name, title and note of the four steps */
  steps?: [step: string, title: string, note: string][];
  /** answers known beforehand, such as the email */
  start?: Partial<Signup>;
  /** under the password: your terms */
  terms?: ReactNode;
  /** shown when it is done: where to go next */
  children?: ReactNode;
  currency?: string;
  locale?: string;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [data, setData] = useState<Signup>({ email: "", password: "", name: "", address: "", colour: colours[0][1], work: "", plan: "", yearly: true, invites: [], ...start });
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [back, setBack] = useState(false);
  const [tried, setTried] = useState(false); /* Continue was pressed here, so problems are shown */
  const [ownAddress, setOwnAddress] = useState(Boolean(start?.address)); /* until it is edited, the address follows the name */
  const [check, setCheck] = useState<Check | null>(null);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState("");
  const [failed, setFailed] = useState("");
  const [shown, setShown] = useState(false);

  const { address } = data, set = (patch: Partial<Signup>) => setData((d) => ({ ...d, ...patch }));
  const work = works.find((w) => w.id === data.work), plan = plans.find((p) => p.id === (data.plan || work?.plan)) ?? plans[0];
  const done = step === steps.length, valid = data.invites.filter(isEmail);
  const checked = check?.address === address ? check : null;
  const met = rules.map(([, , test]) => test.test(data.password)), missing = rules.filter((_, i) => !met[i]).map((r) => r[1]);
  const score = !data.password ? 0 : Math.max(1, met[0] ? met.filter(Boolean).length : Math.min(2, met.filter(Boolean).length));
  const money = (n: number, digits = 2) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const total = work?.items.reduce((sum, [, count, price]) => sum + count * price, 0) ?? 0;

  const ask = useRef(checkAddress);
  useEffect(() => { ask.current = checkAddress; });
  const look = async (signal?: AbortSignal): Promise<Check> => {
    try { return { address, ...(await ask.current(address, signal)) }; } catch (e) { return { address, error: messageOf(e) }; }
  };
  const looking = useRef(look);
  useEffect(() => { looking.current = look; });
  useEffect(() => {
    if (address.length < 3) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => { const found = await looking.current(stop.signal); if (!stop.signal.aborted) setCheck(found); }, 400);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [address]);

  /* a new step starts on its first field; the page itself never takes the focus */
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) form.current?.querySelector<HTMLElement>(".uv-wiz-step :is(input:checked, input:not([type=radio]), h2[tabindex])")?.focus();
    moved.current = false;
  }, [step]);
  function go(to: number) {
    moved.current = true;
    setBack(to < step);
    setStep(to);
    setReached(Math.max(reached, to));
    setTried(false);
    setNote("");
    setFailed("");
  }

  const problems = (at: number, found = checked): Record<string, string> => {
    const all: Record<string, string>[] = [
      { email: isEmail(data.email.trim()) ? "" : data.email ? "That doesn't look like a full email address." : "Add your email address.", password: score < 3 ? "Choose a stronger password." : "" },
      {
        name: data.name.trim().length < 2 ? "Add the name your clients know you by." : "",
        address: address.length < 3 ? "At least 3 characters." : found?.error ?? (found?.free === false ? "Someone already has that one." : ""),
        work: work ? "" : "Pick the closest one. It sets up your invoice.",
      },
      {},
      { invite: valid.length < data.invites.length ? "Fix or remove the address in red." : valid.length > plan.seats ? `${plan.name} has ${plan.seats} ${plan.seats === 1 ? "seat" : "seats"}. Remove ${valid.length - plan.seats}, or go back and choose a larger plan.` : "" },
    ];
    return Object.fromEntries(Object.entries(all[at] ?? {}).filter(([, text]) => text));
  };
  const bad = tried ? problems(step) : {};

  async function next(e: React.FormEvent) {
    e.preventDefault();
    if (busy || done) return;
    if (step === 3 && draft.trim()) return addInvites(draft);
    setFailed("");
    let found = checked;
    if (step === 1 && address.length > 2 && !found?.free) {
      setBusy("Checking the address…");
      setCheck((found = await look()));
      setBusy("");
    }
    /* the last step looks at all of them: an earlier one may have been changed since */
    const at = step < 3 ? step : [0, 1, 2, 3].find((s) => Object.keys(problems(s)).length) ?? 3;
    const first = Object.keys(problems(at, found))[0];
    if (first) {
      if (at !== step) go(at);
      setTried(true);
      return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
    if (step < 3) return go(step + 1);
    setBusy("Creating your workspace…");
    try {
      await onSubmit({ ...data, email: data.email.trim(), name: data.name.trim(), plan: plan.id });
      go(4);
    } catch (e) { setFailed(messageOf(e)); }
    setBusy("");
  }
  function addInvites(text: string) {
    const typed = [...new Set(text.toLowerCase().split(/[\s,;<>]+/).filter(Boolean))], fresh = typed.filter((e) => !data.invites.includes(e) && e !== data.email.trim().toLowerCase());
    set({ invites: [...data.invites, ...fresh] });
    setDraft("");
    setNote(fresh.length < typed.length ? "That one is already in." : "");
  }

  const say = (name: string, hint: ReactNode = "", tone = "") => <p id={`${id}-${name}`} className="uv-wiz-say" data-tone={bad[name] ? "bad" : tone} aria-live="polite">{bad[name] || hint}</p>;
  const field = (name: string) => ({ name, id: `${id}-${name}-field`, "aria-invalid": Boolean(bad[name]), "aria-describedby": `${id}-${name}` });
  const label = (name: string, text: ReactNode) => <label className="uv-wiz-label" htmlFor={`${id}-${name}-field`}>{text}</label>;
  const free = checked?.suggestions?.map((s) => <button key={s} type="button" onClick={() => { setOwnAddress(true); set({ address: s }); }}>{s}</button>);
  const addressSay = address.length < 3 ? "Clients pay you here." : !checked ? "Checking it's free…" : checked.error ?? (checked.free ? `${host}/${address} is yours if you want it.` : <>Someone already has that one.{free?.length ? <> These are free:<br />{free}</> : null}</>);

  const panels = [
    <>
      <div>
        {label("email", "Work email")}
        <div className="uv-wiz-box" data-bad={bad.email}><input {...field("email")} type="email" autoComplete="email" value={data.email} onChange={(e) => set({ email: e.target.value })} /></div>
        {say("email")}
      </div>
      <div>
        {label("password", "Password")}
        <div className="uv-wiz-box" data-bad={bad.password}>
          <input {...field("password")} type={shown ? "text" : "password"} autoComplete="new-password" placeholder="At least 10 characters" value={data.password} onChange={(e) => set({ password: e.target.value })} />
          <button type="button" aria-label="Show password" aria-pressed={shown} onClick={() => setShown(!shown)}><Icon d={`M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z${shown ? "M4 4l16 16" : ""}`} /></button>
        </div>
        <div className="uv-wiz-meter" aria-hidden="true" style={{ "--_c": verdicts[score][1] } as React.CSSProperties}>{rules.map((_, i) => <i key={i} data-on={i < score || undefined} />)}</div>
        <p id={`${id}-password`} className="uv-wiz-say" data-tone={bad.password && "bad"} aria-live="polite"><b>{verdicts[score][0]}</b>{score && missing.length ? `. ${score > 2 ? "Stronger with" : "Add"} ${missing.join(", ")}` : ""}</p>
        <ul className="uv-wiz-rules">{rules.map(([text], i) => <li key={text} data-met={met[i] || undefined}><Icon d="m5 12.500 4.500 4.500L19 7.500" />{text}</li>)}</ul>
      </div>
      {terms ? <p className="uv-wiz-say">{terms}</p> : null}
    </>,
    <>
      <div>
        {label("name", "Business or trading name")}
        <div className="uv-wiz-box" data-bad={bad.name}><input {...field("name")} autoComplete="organization" maxLength={40} value={data.name} onChange={(e) => set({ name: e.target.value, ...(ownAddress ? {} : { address: toAddress(e.target.value).replace(/-$/, "") }) })} /></div>
        {bad.name ? say("name") : null}
      </div>
      <div>
        {label("address", "Your address")}
        <div className="uv-wiz-box" data-bad={bad.address ?? (checked?.free === false ? "" : undefined)} dir="ltr">
          <span aria-hidden="true">{host}/</span>
          <input {...field("address")} autoComplete="off" autoCapitalize="none" spellCheck={false} value={address} onChange={(e) => { setOwnAddress(e.target.value !== ""); set({ address: toAddress(e.target.value) }); }} />
        </div>
        <div id={`${id}-address`} className="uv-wiz-say" aria-live="polite" data-tone={checked?.free ? "ok" : bad.address || checked ? "bad" : ""}>{address.length < 3 && bad.address ? bad.address : addressSay}</div>
      </div>
      <fieldset aria-describedby={`${id}-work`}>
        <legend className="uv-wiz-label">What do you invoice for?</legend>
        <div className="uv-wiz-pick">{works.map((w) => <label key={w.id} className="uv-wiz-tile"><input type="radio" name="work" value={w.id} checked={w.id === data.work} onChange={() => set({ work: w.id })} />{w.icon ? <Icon d={w.icon} /> : null}{w.name}</label>)}</div>
        {bad.work ? say("work") : null}
      </fieldset>
      <fieldset>
        <legend className="uv-wiz-label">Brand colour</legend>
        <div className="uv-wiz-dots">{colours.map(([name, c]) => <label key={c} title={name} style={{ "--_c": c } as React.CSSProperties}><input type="radio" name="colour" aria-label={name} checked={c === data.colour} onChange={() => set({ colour: c })} /></label>)}</div>
      </fieldset>
    </>,
    <>
      <fieldset className="uv-wiz-cycle" aria-label="Billing">
        {[false, true].map((y) => <label key={String(y)}><input type="radio" name="yearly" checked={data.yearly === y} onChange={() => set({ yearly: y })} />{y ? "Yearly" : "Monthly"}</label>)}
      </fieldset>
      <fieldset className="uv-wiz-plans" aria-label="Plan">
        {plans.map((p) => (
          <label key={p.id} className="uv-wiz-tile">
            <input type="radio" name="plan" checked={p === plan} onChange={() => set({ plan: p.id })} />
            <b>{p.name}{work?.plan === p.id ? <small>Suits {work.name.toLowerCase()}</small> : null}</b><strong>{money(data.yearly ? p.yearly : p.monthly, 0)}</strong>
            <small>{p.about}</small><small>a month</small>
          </label>
        ))}
      </fieldset>
    </>,
    <div key="team">
      {label("invite", <>Email addresses, {valid.length} of {plan.seats} on {plan.name}</>)}
      <div className="uv-wiz-box uv-wiz-chips" data-bad={bad.invite} onClick={(e) => e.target === e.currentTarget && e.currentTarget.querySelector("input")?.focus()}>
        {data.invites.map((email) => (
          <div key={email} className="uv-wiz-chip" data-bad={isEmail(email) ? undefined : ""}>
            <i className="uv-wiz-face" aria-hidden="true">{initials(email)}</i><span>{email}</span>
            <button type="button" aria-label={`Remove ${email}`} onClick={(e) => { e.currentTarget.closest(".uv-wiz-box")?.querySelector("input")?.focus(); set({ invites: data.invites.filter((x) => x !== email) }); }}><Icon d="M6 6l12 12M18 6 6 18" /></button>
          </div>
        ))}
        <input
          {...field("invite")} inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={data.invites.length ? "Add another" : "name@company.com"} value={draft}
          onChange={(e) => (/[\s,;]$/.test(e.target.value) ? addInvites(e.target.value) : setDraft(e.target.value))} onBlur={() => draft.trim() && addInvites(draft)}
          onPaste={(e) => { const text = e.clipboardData.getData("text"); if (/[\s,;]/.test(text.trim())) { e.preventDefault(); addInvites(text); } }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !draft && data.invites.length) set({ invites: data.invites.slice(0, -1) }); }}
        />
      </div>
      {say("invite", note || "Press Enter after each one, or paste a list.")}
    </div>,
  ];

  const url = `${host}/${address || "…"}`, end = ["Continue", "Continue", `Continue with ${plan.name}`, valid.length ? `Send ${valid.length} ${valid.length === 1 ? "invite" : "invites"} and finish` : "Finish"][step];
  return (
    <div className="uv-wiz">
      <style href="uv-signup-wizard" precedence="medium">{css}</style>
      <div className="uv-wiz-in">
        <form ref={form} noValidate onSubmit={next}>
          <ol className="uv-wiz-bar">
            {steps.map(([name], i) => <li key={name}><button type="button" disabled={done || Boolean(busy) || i > reached} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined} onClick={() => i !== step && go(i)}>{name}</button></li>)}
          </ol>
          <div className="uv-wiz-step" key={step} role="group" aria-labelledby={`${id}-title`} data-back={back || undefined}>
            <h2 id={`${id}-title`} tabIndex={done ? -1 : undefined}>{done ? "You're in." : steps[step][1]}</h2>
            <p className="uv-wiz-lede">{done ? <>{data.name} is set up at <b>{url}</b>.{valid.length ? ` ${valid.length} ${valid.length === 1 ? "invite is" : "invites are"} on the way.` : ""}</> : steps[step][2]}</p>
            {done ? children : panels[step]}
          </div>
          {done ? null : (
            <div className="uv-wiz-foot">
              {failed ? <p role="alert">{failed}</p> : null}
              {step ? <button type="button" disabled={Boolean(busy)} onClick={() => go(step - 1)}>Back</button> : null}
              <button type="submit" aria-busy={Boolean(busy)}><span aria-live="polite">{busy || end}</span></button>
            </div>
          )}
        </form>
        {/* repeats the answers, so there is nothing here for a screen reader */}
        <div className="uv-wiz-see" aria-hidden="true" style={{ "--_c": data.colour } as React.CSSProperties}>
          <div className="uv-wiz-win">
            <div>
              <i className="uv-wiz-logo" style={{ fontStyle: "normal" }}>{[...data.name.trim()][0]?.toUpperCase() ?? "?"}</i>
              <span style={{ flex: 1 }}><b>{data.name}</b><small dir="ltr">{url}</small></span>
              {valid.slice(0, 3).map((e) => <i key={e} className="uv-wiz-face">{initials(e)}</i>)}
              <span className="uv-wiz-tag">{reached > 1 ? plan.name : "Trial"}</span>
            </div>
            <section className="uv-wiz-inv">
              <h3>Invoice</h3>
              <small>INV-0001</small>
              <div className="uv-wiz-two">
                <div><small>From</small><b>{data.name}</b><small>{isEmail(data.email) ? data.email : ""}</small></div>
                <div><small>Bill to</small><b>{work?.client}</b><small>{work?.place}</small></div>
              </div>
              <table key={data.work}>
                <thead><tr><th>Description</th><th>Qty</th><th>Amount</th></tr></thead>
                <tbody>{(work?.items ?? [null, null, null]).map((item, i) => <tr key={i}><td>{item?.[0]}</td><td>{item?.[1]}</td><td>{item ? money(item[1] * item[2]) : null}</td></tr>)}</tbody>
              </table>
              <p className="uv-wiz-sum"><b>Total due</b><strong>{work ? money(total) : "—"}</strong><span>{reached > 1 && !plan.monthly ? "Pay by transfer" : "Pay by card"}</span></p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

/* sample data: the clients, prices and addresses are invented */
const works: Work[] = [
  { id: "design", name: "Design", icon: "m12 3 6 8-6 10-6-10zM12 3v8", plan: "pro", client: "Oakridge Coffee Co.", place: "Portland, Oregon", items: [["Brand identity and logo suite", 1, 1800], ["Packaging artwork", 3, 220], ["Revisions", 4, 65]] },
  { id: "dev", name: "Development", icon: "m8.500 7-5 5 5 5M15.500 7l5 5-5 5", plan: "pro", client: "Tidewater Logistics", place: "Savannah, Georgia", items: [["Shipment tracker, sprint 3", 1, 3200], ["API integration, hours", 12, 95], ["Hosting setup", 1, 150]] },
  { id: "photo", name: "Photo, video", icon: "M4 8.500h3L8.500 6h7L17 8.500h3V19H4zM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z", plan: "studio", client: "Marisol and Teo", place: "Wedding, 14 June", items: [["Wedding day coverage", 1, 2600], ["Edited gallery", 1, 450], ["Second shooter", 1, 380]] },
];
const plans: Plan[] = [
  { id: "solo", name: "Solo", monthly: 0, yearly: 0, seats: 1, about: "Five invoices a month, paid by bank transfer." },
  { id: "pro", name: "Pro", monthly: 12, yearly: 10, seats: 2, about: "Unlimited invoices, card payments and reminders." },
  { id: "studio", name: "Studio", monthly: 29, yearly: 24, seats: 9, about: "Everything in Pro, plus time, expenses and a client portal." },
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function SignupWizardExample() {
  return (
    <SignupWizard
      host="paperline.app" works={works} plans={plans} start={{ email: "maya.okafor@example.com" }} terms={<>By continuing you agree to the <a href="#terms">terms</a>.</>}
      checkAddress={async (address) => { await wait(400); const free = !["fieldnotes", "studio", "design"].includes(address); return { free, suggestions: free ? [] : [`${address}-studio`, `hello-${address}`] }; }}
      onSubmit={async (signup) => { await wait(700); if (signup.address === "offline") throw new Error("We couldn't reach the server. Your answers are still here."); }}
    >
      <p>Your first invoice is drafted and ready to send.</p>
    </SignupWizard>
  );
}
