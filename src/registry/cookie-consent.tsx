"use client";

/**
 * Cookie consent. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CookieConsent value={consent} onChange={save} categories={categories} />
 *
 * `null` means not asked yet and shows the banner. `undefined` means not known yet and shows nothing. It stores nothing itself; save the choices in `onChange`:
 *
 *   const [consent, setConsent] = useState<CookieChoices | null>();
 *   useEffect(() => setConsent(JSON.parse(localStorage.getItem("consent") ?? "null")), []);
 *   const save = (c: CookieChoices) => { localStorage.setItem("consent", JSON.stringify(c)); setConsent(c); };
 *
 * Load a script only once its category is true (`consent?.analytics`). Everything optional is off until chosen, and
 * Reject weighs the same as Accept: keep it that way, the law in many places asks for it. Render it first in the page, so the keyboard reaches it first.
 */
import { useEffect, useId, useRef, useState } from "react";

const css = `
.uv-cook, .uv-cook * { box-sizing: border-box; }
.uv-cook { --_ink: var(--uv-ink, #2a1f14); --_paper: var(--uv-surface, #fffaf1); --_a: var(--uv-accent, #9c3a17); --_soft: #66573f; --_line: #e2d5bc; --_wash: #efe4cd; --_on: #4c6848; --_serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif; color: var(--_ink); font: 14px/22px "Avenir Next", "Segoe UI", system-ui, sans-serif; }
.uv-cook :is(h2, h3, p, ul) { margin: 0; padding: 0; }
.uv-cook button { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-cook :focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-cook h2 { font: 400 22px/28px var(--_serif); }
.uv-cook-banner { position: fixed; z-index: 50; inset: auto 24px 24px; display: flex; gap: 24px; max-width: 800px; margin-inline: auto; padding: 20px 28px 20px 30px; border: 1px solid #cdbd9f; border-radius: var(--uv-radius, 6px); background: var(--_paper); box-shadow: 0 12px 36px #2a1f1433; animation: uv-cook-in .22s ease-out; }
.uv-cook-banner > svg { flex: none; width: 40px; height: 40px; }
.uv-cook-banner p { margin-top: 4px; text-wrap: pretty; }
.uv-cook-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.uv-cook .uv-cook-btn { min-width: 120px; min-height: 44px; padding: 4px 16px; border-radius: 4px; box-shadow: inset 0 0 0 1px var(--_ink); font-weight: 600; transition: background .15s; }
.uv-cook-btn:hover { background: var(--_wash); }
.uv-cook .uv-cook-btn[data-solid] { background: var(--_ink); color: var(--_paper); }
.uv-cook .uv-cook-btn[data-solid]:hover { background: color-mix(in srgb, var(--_ink) 85%, var(--_paper)); }
.uv-cook .uv-cook-text { min-height: 44px; padding: 0 12px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; }
.uv-cook-text:hover { color: var(--_a); }
.uv-cook-corner { position: fixed; z-index: 49; inset: auto 24px 24px; display: flex; align-items: center; gap: 8px; pointer-events: none; }
.uv-cook-corner button { flex: none; display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 16px 0 14px; border: 1px solid #cdbd9f; border-radius: 4px; background: var(--_paper); box-shadow: 0 6px 16px #2a1f141a; font-weight: 600; pointer-events: auto; }
.uv-cook-corner button:hover { background: var(--_wash); }
.uv-cook-corner > span:not(:empty) { padding: 11px 14px; border-radius: 4px; background: var(--_ink); color: var(--_paper); animation: uv-cook-in .2s ease-out; }
.uv-cook-icon { flex: none; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; }
.uv-cook dialog { width: min(720px, calc(100vw - 32px)); max-width: none; max-height: min(640px, calc(100dvh - 32px)); margin: auto; padding: 0; overflow: hidden; border: 1px solid #cdbd9f; border-radius: var(--uv-radius, 6px); background: var(--_paper); color: inherit; box-shadow: 0 24px 64px #2a1f1447; }
.uv-cook dialog[open] { display: flex; flex-direction: column; animation: uv-cook-in .22s ease-out; }
.uv-cook dialog::backdrop { background: #2a1f1475; }
.uv-cook-head { flex: none; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 20px 24px 16px; border-bottom: 1px solid var(--_line); }
.uv-cook-head h2 { font-size: 28px; line-height: 32px; outline: 0; }
.uv-cook-head p { margin-top: 4px; }
.uv-cook .uv-cook-x { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: -8px; border-radius: 4px; color: var(--_soft); }
.uv-cook-x:hover { background: var(--_wash); }
.uv-cook-body { min-height: 0; padding: 0 24px; overflow-y: auto; overscroll-behavior: contain; }
.uv-cook-cat { padding: 14px 0 8px; }
.uv-cook-cat + .uv-cook-cat { border-top: 1px solid var(--_line); }
.uv-cook-cat > div { display: flex; justify-content: space-between; gap: 24px; line-height: 20px; }
.uv-cook-cat h3 { font: 400 19px/24px var(--_serif); }
.uv-cook-always, .uv-cook-sw { flex: none; display: flex; align-items: center; align-self: flex-start; gap: 8px; min-height: 24px; color: var(--_soft); font-size: 13px; font-weight: 600; }
.uv-cook-always { gap: 4px; }
.uv-cook-sw { min-height: 44px; margin: -10px 0; cursor: pointer; }
.uv-cook-sw input { appearance: none; position: relative; width: 44px; height: 24px; margin: 0; border: 1.5px solid #80704f; border-radius: 12px; background: var(--_paper); cursor: pointer; transition: background .16s; }
.uv-cook-sw input::after { content: ""; position: absolute; top: 2.5px; inset-inline-start: 2.5px; width: 16px; height: 16px; border-radius: 50%; background: #80704f; transition: inset-inline-start .16s, background .16s; }
.uv-cook-sw input:checked { border-color: var(--_on); background: var(--_on); }
.uv-cook-sw input:checked::after { inset-inline-start: 22.5px; background: var(--_paper); }
.uv-cook-sw:has(:checked) { color: var(--_on); }
.uv-cook summary { display: inline-flex; align-items: center; gap: 4px; min-height: 32px; border-radius: 2px; color: var(--_a); font-size: 13px; font-weight: 600; list-style: none; cursor: pointer; }
.uv-cook summary::-webkit-details-marker { display: none; }
.uv-cook summary:hover { text-decoration: underline; text-underline-offset: 3px; }
.uv-cook summary svg { width: 14px; transition: transform .2s; }
.uv-cook details[open] summary svg { transform: rotate(180deg); }
.uv-cook-cat ul { padding-bottom: 6px; list-style: none; font-size: 13px; line-height: 20px; }
.uv-cook-cat li { display: grid; grid-template-columns: 110px minmax(0, 1fr) auto; gap: 0 12px; padding: 6px 0; border-top: 1px solid var(--_line); }
.uv-cook-cat code { font: 12px/20px ui-monospace, Menlo, Consolas, monospace; overflow-wrap: anywhere; }
.uv-cook-cat li span { color: var(--_soft); }
.uv-cook-foot { flex: none; display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 24px; border-top: 1px solid var(--_line); background: var(--_wash); }
.uv-cook-foot .uv-cook-btn:hover { background: var(--_paper); }
.uv-cook-foot [data-solid] { margin-inline-start: auto; }
@keyframes uv-cook-in { from { opacity: 0; transform: translateY(10px); } }
@media (max-width: 640px) {
  .uv-cook-banner { inset: auto 8px 8px; padding: 16px; }
  .uv-cook-banner > svg { display: none; }
  .uv-cook-corner { inset: auto 12px 12px; flex-wrap: wrap-reverse; }
  .uv-cook-acts, .uv-cook-foot { display: grid; grid-template-columns: 1fr 1fr; }
  .uv-cook .uv-cook-btn { min-width: 0; }
  .uv-cook-acts .uv-cook-text { grid-column: 1 / -1; }
  .uv-cook dialog { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); }
  .uv-cook-head, .uv-cook-foot { padding: 14px 16px; }
  .uv-cook-body { padding: 0 16px; }
  .uv-cook-cat > div { gap: 12px; }
  .uv-cook-cat li { grid-template-columns: minmax(0, 1fr); }
  .uv-cook-foot [data-solid] { grid-area: 1 / 1 / auto / -1; margin: 0; }
}
@media (prefers-reduced-motion: reduce) { .uv-cook, .uv-cook *, .uv-cook *::after { animation: none !important; transition: none !important; } }
`;

/** The optional categories by id. A missing one counts as off. */
export type CookieChoices = Record<string, boolean>;
export type CookieCategory = {
  id: string;
  name: string;
  description: string;
  /** always on, with no switch: only for what the site cannot work without */
  required?: boolean;
  cookies?: { name: string; purpose: string; keptFor: string }[];
};

const TEXT = {
  title: "A word about cookies",
  intro: "We use a few to keep the site working. The others are up to you, and the site works the same either way.",
  reject: "Reject all",
  accept: "Accept all",
  choose: "Choose",
  save: "Save choices",
  dialogTitle: "Choose your cookies",
  dialogIntro: "Everything optional starts off. Nothing changes until you save.",
  always: "Always on",
  on: "On",
  off: "Off",
  close: "Close without saving",
  privacy: "Privacy",
  cookies: (n: number) => (n === 1 ? "See the cookie" : `See the ${n} cookies`),
  keptFor: (time: string) => `Kept for ${time}`,
  /** `on` holds the names of the categories that are on, out of `total` */
  summary: (on: string[], total: number) =>
    !on.length ? "Only the necessary cookies are on." : on.length === total ? "All cookies are on." : `${on.join(", ").replace(/, ([^,]*)$/, " and $1")} ${on.length > 1 ? "are" : "is"} on. The rest are off.`,
  saved: "Saved.",
};

export function CookieConsent({
  value, onChange, categories, text,
}: {
  /** null: not asked yet. undefined: still being read, so nothing shows */
  value: CookieChoices | null | undefined;
  /** called with every optional category, when the visitor rejects, accepts or saves */
  onChange: (choices: CookieChoices) => void;
  categories: CookieCategory[];
  /** your own words, or another language */
  text?: Partial<typeof TEXT>;
}) {
  const id = useId();
  const t = { ...TEXT, ...text };
  const dialog = useRef<HTMLDialogElement>(null);
  const privacy = useRef<HTMLButtonElement>(null);
  const decided = useRef(false);
  const [draft, setDraft] = useState<CookieChoices>({});
  const [note, setNote] = useState("");
  const optional = categories.filter((c) => !c.required);
  const summary = (choices: CookieChoices) => t.summary(optional.filter((c) => choices[c.id]).map((c) => c.name), optional.length);

  /* the banner leaves with the button that was pressed: move on to the one that reopens it */
  useEffect(() => {
    if (value && decided.current) privacy.current?.focus({ preventScroll: true });
    decided.current = false;
  }, [value]);
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 5000);
    return () => clearTimeout(timer);
  }, [note]);

  const open = () => {
    setDraft(value ?? {});
    setNote("");
    const el = dialog.current!;
    el.showModal();
    el.querySelector("h2")!.focus();
    el.querySelector(".uv-cook-body")!.scrollTop = 0;
  };
  const decide = (choose: (id: string) => boolean) => {
    const choices = Object.fromEntries(optional.map((c) => [c.id, choose(c.id)]));
    decided.current = true;
    dialog.current!.close();
    setNote(`${t.saved} ${summary(choices)}`);
    onChange(choices);
  };
  const reject = () => decide(() => false);
  const accept = () => decide(() => true);

  return (
    <div className="uv-cook">
      <style href="uv-cookie-consent" precedence="medium">{css}</style>
      {value === null ? (
        <section className="uv-cook-banner" aria-labelledby={`${id}-banner`}>
          <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 36C16 26 21 15 30 5" fill="none" stroke="#4c6848" strokeWidth="1.5" strokeLinecap="round" /><path fill="#7f9673" d="M15.5 28c-4.5-.2-7.8-3-9-7 4.3-.3 8 2.5 9 7ZM19.8 20.3c-4.4-.5-7.3-3.3-8.3-7.3 4.2 0 7.5 3 8.3 7.3ZM24.3 13.3c-3.5-1-5.8-3.7-6.3-7.1 3.5.5 6 3.3 6.3 7.1Z" /><path fill="#4c6848" d="M16.7 26c.8-4.5 4.1-7.3 8.2-7.7 0 4.3-3.5 7.3-8.2 7.7ZM21.3 18c1-4.3 4.2-6.7 8.1-6.8-.3 4.1-3.7 6.8-8.1 6.8Z" /></svg>
          <div>
            <h2 id={`${id}-banner`}>{t.title}</h2>
            <p>{t.intro}</p>
            <div className="uv-cook-acts">
              <button type="button" className="uv-cook-btn" data-solid onClick={reject}>{t.reject}</button>
              <button type="button" className="uv-cook-btn" data-solid onClick={accept}>{t.accept}</button>
              <button type="button" className="uv-cook-text" aria-haspopup="dialog" onClick={open}>{t.choose}</button>
            </div>
          </div>
        </section>
      ) : null}
      <div className="uv-cook-corner">
        {value ? <button type="button" ref={privacy} aria-haspopup="dialog" onClick={open}><Icon d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6zM9 12l2 2 4-4" />{t.privacy}</button> : null}
        <span role="status">{note}</span>
      </div>
      <dialog ref={dialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-intro`} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="uv-cook-head">
          <div>
            <h2 id={`${id}-title`} tabIndex={-1}>{t.dialogTitle}</h2>
            <p id={`${id}-intro`}>{value ? summary(value) : t.dialogIntro}</p>
          </div>
          <button type="button" className="uv-cook-x" aria-label={t.close} onClick={() => dialog.current!.close()}><Icon d="M6 6l12 12M18 6 6 18" /></button>
        </div>
        <div className="uv-cook-body">
          {categories.map((c) => (
            <section key={c.id} className="uv-cook-cat" aria-labelledby={`${id}-${c.id}`}>
              <div>
                <div><h3 id={`${id}-${c.id}`}>{c.name}</h3><p id={`${id}-${c.id}-about`}>{c.description}</p></div>
                {c.required ? <span className="uv-cook-always"><Icon d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3" />{t.always}</span> : (
                  <label className="uv-cook-sw">
                    <span aria-hidden="true">{draft[c.id] ? t.on : t.off}</span>
                    <input type="checkbox" role="switch" aria-labelledby={`${id}-${c.id}`} aria-describedby={`${id}-${c.id}-about`} checked={!!draft[c.id]} onChange={(e) => setDraft({ ...draft, [c.id]: e.target.checked })} />
                  </label>
                )}
              </div>
              {c.cookies?.length ? (
                <details>
                  <summary>{t.cookies(c.cookies.length)}<Icon d="m6 9 6 6 6-6" /></summary>
                  <ul role="list">{c.cookies.map((k) => <li key={k.name}><code>{k.name}</code>{k.purpose}<span>{t.keptFor(k.keptFor)}</span></li>)}</ul>
                </details>
              ) : null}
            </section>
          ))}
        </div>
        <div className="uv-cook-foot">
          <button type="button" className="uv-cook-btn" onClick={reject}>{t.reject}</button>
          <button type="button" className="uv-cook-btn" onClick={accept}>{t.accept}</button>
          <button type="button" className="uv-cook-btn" data-solid onClick={() => decide((c) => !!draft[c])}>{t.save}</button>
        </div>
      </dialog>
    </div>
  );
}

const Icon = ({ d }: { d: string }) => <svg className="uv-cook-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

/* sample cookies of an invented recipe site: list your own */
const CATEGORIES: CookieCategory[] = [
  {
    id: "necessary", name: "Strictly necessary", required: true, description: "The site breaks without these: signing in, and remembering this very choice. They never follow you anywhere.",
    cookies: [{ name: "session", purpose: "Keeps you signed in as you move between pages", keptFor: "this visit" }, { name: "consent", purpose: "Remembers the choices you make here", keptFor: "6 months" }],
  },
  {
    id: "functional", name: "Functional", description: "Remembers your saved recipes, and cups or grams. Without them you’d set these again each visit.",
    cookies: [{ name: "saved", purpose: "Holds the recipes you’ve saved on this browser", keptFor: "1 year" }, { name: "units", purpose: "Metric or cups, whichever you picked", keptFor: "1 year" }],
  },
  {
    id: "analytics", name: "Analytics", description: "Tells us which recipes get cooked. Counted together, never tied to your name.",
    cookies: [{ name: "visit", purpose: "Counts one visit per page, without naming you", keptFor: "30 days" }],
  },
  {
    id: "advertising", name: "Advertising", description: "Lets our ad partner pick ads closer to your interests. Say no and you’ll see the same number of ads, just less relevant ones.",
    cookies: [{ name: "ad_id", purpose: "Recognises your browser across sites using our ad partner", keptFor: "13 months" }, { name: "ad_cap", purpose: "Stops the same ad appearing over and over", keptFor: "30 days" }],
  },
];

export default function CookieConsentExample() {
  const [consent, setConsent] = useState<CookieChoices | null>(null); /* save it for real as shown at the top */
  return (
    <div style={{ minHeight: 420, padding: 28, borderRadius: 12, background: "#f6eedf", color: "#2a1f14", font: '15px/24px "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <CookieConsent
        value={consent} onChange={setConsent} categories={CATEGORIES}
        text={{ intro: "We use a few to keep the site working. With your say-so, we’d also remember your saved recipes, see which ones get cooked, and show ads that pay for the test kitchen. The recipes are the same either way." }}
      />
      <p style={{ margin: 0, fontSize: 13, color: "#66573f" }}>{consent?.advertising ? "Advertisement, picked for your interests" : "Advertisement, not personalised"}</p>
      <p style={{ margin: "2px 0 0", font: '400 24px/32px "Iowan Old Style", Palatino, Georgia, serif' }}>{consent?.advertising ? "Saffron from one small farm" : "Clay pots, thrown by hand"}</p>
    </div>
  );
}
