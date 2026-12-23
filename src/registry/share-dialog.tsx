"use client";

/**
 * Share dialog. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ShareDialog open={open} onOpenChange={setOpen} title="Q3 launch plan" link={url} people={people} team={team} access={access} onInvite={(people, message, notify) => api.invite(people, message, notify)} onRole={…} onRemove={…} onRestore={…} onResend={…} onAccess={…} />
 *
 * You own `people` and `access`: update them inside each callback, before its promise resolves. Until then
 * the change is already on screen. If the promise rejects the change is taken back, the error's message
 * is shown, and the people and message of a failed invite return to the form.
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const css = `
.uv-shar, .uv-shar * { box-sizing: border-box; }
.uv-shar { --_a: var(--uv-accent, #1f3b8f); --_on: var(--uv-on, #fff); --_bg: var(--uv-surface, #fff); --_ink: var(--uv-ink, #1c1b19); --_r: var(--uv-radius, 14px); --_soft: #5f5b53; --_line: #e7e4dd; --_edge: #d6d2c9; --_hi: #f5f3ef; --_bad: #b42318; --_ok: #1d6b45; width: min(560px, calc(100vw - 32px)); max-width: none; max-height: calc(100dvh - 48px); margin: auto; padding: 0; border: 0; border-radius: var(--_r); overflow: hidden; background: var(--_bg); color: var(--_ink); font: 14px/20px system-ui, "Helvetica Neue", Arial, sans-serif; box-shadow: 0 24px 56px -20px #1c1b196b, 0 0 0 1px #1c1b1914; }
.uv-shar[open] { display: flex; flex-direction: column; animation: uv-shar-in .22s; }
.uv-shar::backdrop { background: #1c1b1970; }
.uv-shar button, .uv-shar select { margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-shar :is(button, select, textarea, [type="checkbox"]):focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-shar :is(h2, h3, p, ul) { margin: 0; padding: 0; list-style: none; }
.uv-shar svg { flex: none; width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.uv-shar-top { display: flex; align-items: center; gap: 12px; padding-block: 14px 10px; padding-inline: 24px 14px; }
.uv-shar-top h2 { flex: 1; min-width: 0; overflow: hidden; font-size: 18px; line-height: 24px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
.uv-shar .uv-shar-x { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 8px; color: var(--_soft); }
.uv-shar .uv-shar-x:hover { background: var(--_hi); color: var(--_ink); }
.uv-shar-body { flex: 1; min-height: 0; padding: 2px 24px 16px; overflow-y: auto; overscroll-behavior: contain; }
.uv-shar-inv { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 8px; }
.uv-shar-field { position: relative; flex: 1 1 260px; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 40px; padding: 5px 8px; border: 1px solid #918c81; border-radius: 8px; cursor: text; }
.uv-shar-field:focus-within { border-color: var(--_a); box-shadow: 0 0 0 1px var(--_a); }
.uv-shar-field[data-bad] { border-color: var(--_bad); box-shadow: 0 0 0 1px var(--_bad); }
.uv-shar-field input { flex: 1; min-width: 110px; height: 28px; margin: 0; padding: 0 4px; border: 0; outline: 0; background: none; color: inherit; font: inherit; }
.uv-shar ::placeholder { color: #6e6a62; opacity: 1; }
.uv-shar-chip { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 28px; padding: 0 2px 0 3px; border-radius: 6px; background: var(--_hi); box-shadow: inset 0 0 0 1px var(--_line); font-size: 13px; animation: uv-shar-pop .18s; }
.uv-shar-chip > span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uv-shar-chip[data-armed] { box-shadow: inset 0 0 0 1.5px var(--_a); }
.uv-shar-chip button { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 4px; color: var(--_soft); }
.uv-shar-chip button:hover { background: var(--_line); }
.uv-shar-pic { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #e9e6df; color: var(--_soft); font-size: 13px; font-weight: 600; }
.uv-shar-chip .uv-shar-pic { width: 22px; height: 22px; font-size: 9.5px; }
.uv-shar-chip svg { width: 13px; height: 13px; }
.uv-shar select { height: 34px; padding-inline: 8px 24px; border-radius: 8px; appearance: none; field-sizing: content; max-width: 100%; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235f5b53' stroke-width='2'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E") no-repeat right 5px center / 16px; font-weight: 500; text-overflow: ellipsis; }
.uv-shar select:dir(rtl) { background-position-x: left 5px; }
.uv-shar select:hover { background-color: var(--_hi); }
.uv-shar-inv select { height: 40px; border: 1px solid var(--_edge); }
.uv-shar .uv-shar-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 40px; padding: 0 16px; border: 1px solid var(--_edge); border-radius: 8px; font-weight: 500; white-space: nowrap; }
.uv-shar-btn:hover { background: var(--_hi); }
.uv-shar .uv-shar-btn[data-main] { border-color: var(--_a); background: var(--_a); color: var(--_on); }
.uv-shar .uv-shar-btn:disabled { opacity: .4; cursor: default; }
.uv-shar .uv-shar-btn[data-done] { border-color: #b9d7c6; background: #f1f8f4; color: var(--_ok); }
.uv-shar-btn[data-done] svg { animation: uv-shar-pop .18s; }
.uv-shar-opts { position: absolute; z-index: 5; top: calc(100% + 5px); inset-inline: 0; max-width: 400px; padding: 4px; border-radius: 10px; background: var(--_bg); box-shadow: 0 0 0 1px #1c1b191a, 0 14px 30px -12px #1c1b194d; }
.uv-shar-row { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 0; }
.uv-shar-opts .uv-shar-row { min-height: 48px; padding: 5px 8px; border-radius: 6px; cursor: pointer; }
.uv-shar-opts [aria-selected="true"] { background: var(--_hi); }
.uv-shar mark { background: none; color: var(--_a); font-weight: 650; }
.uv-shar-who { flex: 1; min-width: 0; }
.uv-shar-who > :is(b, small) { display: block; overflow: hidden; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
.uv-shar small { color: var(--_soft); font-size: 12.5px; font-weight: 400; }
.uv-shar-who > small[data-wrap] { white-space: normal; }
.uv-shar-who > small i { display: inline-block; width: 7px; height: 7px; margin-inline-end: 6px; border: 1.5px solid #a06c0c; border-radius: 50%; }
.uv-shar-who small button { min-height: 24px; color: var(--_a); font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.uv-shar-who small button:disabled { color: var(--_ok); text-decoration: none; cursor: default; }
.uv-shar-who select { margin-inline-start: -8px; height: 28px; }
.uv-shar-new { animation: uv-shar-in .24s; }
.uv-shar h3 { margin-top: 20px; font-size: 13px; font-weight: 600; }
.uv-shar-more { display: grid; gap: 8px; margin-top: 8px; color: var(--_soft); font-size: 13px; animation: uv-shar-in .2s; }
.uv-shar-more textarea { width: 100%; height: 64px; margin: 0; padding: 9px 12px; border: 1px solid #918c81; border-radius: 8px; background: none; color: var(--_ink); font: inherit; font-size: 14px; resize: vertical; }
.uv-shar-more label { display: flex; align-items: center; gap: 8px; width: fit-content; min-height: 24px; cursor: pointer; }
.uv-shar-more input { width: 16px; height: 16px; margin: 0; accent-color: var(--_a); }
.uv-shar-bad { margin-top: 6px; color: var(--_bad); font-size: 13px; }
.uv-shar-note:not(:empty) { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 6px 24px; background: var(--_hi); font-size: 13px; overflow-wrap: anywhere; }
.uv-shar-note[role="alert"] { background: #fdf0ee; color: var(--_bad); }
.uv-shar-note button { min-height: 28px; color: var(--_a); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.uv-shar-foot { display: flex; justify-content: space-between; gap: 12px; padding: 14px 24px; border-top: 1px solid var(--_line); }
.uv-shar-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@keyframes uv-shar-in { from { opacity: 0; transform: translateY(8px); } }
@keyframes uv-shar-pop { from { opacity: 0; transform: scale(.85); } }
@media (max-width: 560px) { .uv-shar { width: 100vw; max-height: calc(100dvh - 24px); margin: auto 0 0; border-end-start-radius: 0; border-end-end-radius: 0; } .uv-shar-top { padding-inline: 16px 8px; } .uv-shar-body { padding-inline: 16px; } .uv-shar-inv select { flex: 1; } .uv-shar-who > :is(b, small) { overflow-wrap: anywhere; white-space: normal; } .uv-shar-note:not(:empty), .uv-shar-foot { padding-inline: 16px; } .uv-shar-foot .uv-shar-btn { flex: 1; } }
@media (prefers-reduced-motion: reduce) { .uv-shar, .uv-shar * { animation: none !important; } }
`;

export type Role = "view" | "comment" | "edit";
export type Person = { /** also their id */ email: string; name?: string; role: Role | "owner"; you?: boolean; /** invited, has not joined yet */ pending?: boolean };
export type Teammate = { name: string; email: string };
/** `org` is everyone in your organization, `link` everyone who has the link */
export type Access = { scope: "none" | "org" | "link"; role: Role };

const roles: Record<Role, string> = { view: "Can view", comment: "Can comment", edit: "Can edit" };
const valid = /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i;
const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const lower = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/* where a word of `name` starts with the query, accents aside */
const hit = (name: string, q: string) => ` ${lower(name)}`.indexOf(` ${lower(q)}`);
const mail = "M3.5 5.5h17v13h-17zM4 7l8 6 8-6", tick = "m5 12.5 4.5 4.5L19 7.5", cross = "M7 7l10 10M17 7 7 17";
const icons = { none: "M5 10.5h14v10H5zM8.5 10.5v-3a3.5 3.5 0 0 1 7 0v3", org: "M4.5 20.5v-14l7-3v17M11.5 8.5h8v12M4 20.5h16M7.5 9.5v.01M7.5 13v.01M7.5 16.5v.01M15 12v.01M15 15.5v.01", link: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM3.5 12h17M12 3.5c5 5.5 5 11.5 0 17-5-5.5-5-11.5 0-17Z" };
const chain = "M10 14a4 4 0 0 0 5.66 0l3.17-3.17a4 4 0 0 0-5.66-5.66l-1.1 1.1M14 10a4 4 0 0 0-5.66 0l-3.17 3.17a4 4 0 0 0 5.66 5.66l1.1-1.1";
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const tones = [["#efe4d0", "#6b4f22"], ["#dae4f1", "#24477a"], ["#dce8d6", "#2f5a2a"], ["#f2dcd8", "#8a2f25"], ["#e5def0", "#4d3a7a"], ["#dfe3e7", "#36424d"]];
function Picture({ name }: { name?: string }) {
  if (!name) return <span className="uv-shar-pic" aria-hidden="true"><Icon d={mail} /></span>;
  const [background, color] = tones[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % tones.length];
  return <span className="uv-shar-pic" aria-hidden="true" style={{ background, color }}>{name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>;
}

export function ShareDialog({ open, onOpenChange, title, link, people, team = [], access, orgName, onInvite, onRole, onRemove, onRestore, onResend, onAccess }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** the name of the thing being shared */
  title: string;
  link: string;
  people: Person[];
  /** suggested while typing; anyone else is invited by email as a guest */
  team?: Teammate[];
  access: Access;
  /** adds the choice "Anyone at …" */
  orgName?: string;
  /** `people` is ready to be added to your list */
  onInvite: (people: Person[], message: string, notify: boolean) => Promise<unknown>;
  onRole: (email: string, role: Role) => Promise<unknown>;
  onRemove: (email: string) => Promise<unknown>;
  /** undoes a removal */
  onRestore: (person: Person) => Promise<unknown>;
  onResend: (email: string) => Promise<unknown>;
  onAccess: (access: Access) => Promise<unknown>;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const [changes, setChanges] = useState<((list: Person[]) => Person[])[]>([]);
  const [next, setNext] = useState<Access | null>(null);
  const [chips, setChips] = useState<{ email: string; name?: string }[]>([]);
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const [shut, setShut] = useState(false); /* Escape hides the suggestions until the next letter */
  const [armed, setArmed] = useState(false);
  const [bad, setBad] = useState("");
  const [role, setRole] = useState<Role>("edit");
  const [message, setMessage] = useState("");
  const [notify, setNotify] = useState(true);
  const [note, setNote] = useState<{ text: string; failed?: boolean; undo?: () => void } | null>(null);
  const [resent, setResent] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = dialog.current!;
    if (open && !el.open) { el.showModal(); input.current?.focus(); }
    else if (!open && el.open) el.close();
  }, [open]);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const shown = changes.reduce((l, change) => change(l), people);
  const now = next ?? access;
  const q = text.trim();
  const free = (email: string) => !shown.some((p) => same(p.email, email)) && !chips.some((c) => same(c.email, email));
  const found = q && !shut ? team.filter((m) => free(m.email) && (hit(m.name, q) >= 0 || m.email.toLowerCase().startsWith(q.toLowerCase()))).slice(0, 5) : [];
  const options: { email: string; name?: string }[] = found.length ? found : !shut && valid.test(q) && free(q) ? [{ email: q }] : [];

  async function run(change: (list: Person[]) => Person[], work: () => Promise<unknown>, done: string, undo?: () => void) {
    setChanges((l) => [...l, change]);
    setNote({ text: done, undo });
    try { await work(); return true; } catch (e) { setNote({ text: reason(e), failed: true }); return false; } finally { setChanges((l) => l.filter((c) => c !== change)); }
  }
  /* turns typed or pasted text into chips; what is not an address stays in the field */
  function commit(value: string) {
    const added = [...chips], rest: string[] = [];
    let error = "";
    for (const email of value.replace(/[^,;<>]*<([^<>]*)>/g, "$1,").split(/[\s,;]+/).filter(Boolean)) {
      if (!valid.test(email)) { rest.push(email); error ||= `“${email}” isn’t a valid email address`; }
      else if (shown.some((p) => same(p.email, email))) error ||= `${email} already has access`;
      else if (!added.some((c) => same(c.email, email))) added.push(team.find((m) => same(m.email, email)) ?? { email });
    }
    setChips(added);
    setText(rest.join(" "));
    setBad(error);
    return { added, ok: !rest.length };
  }
  function pick(who: { email: string; name?: string }) { setChips((c) => [...c, who]); setText(""); setBad(""); setAt(0); input.current?.focus(); }
  function drop(email: string) { setChips((c) => c.filter((x) => x.email !== email)); setArmed(false); input.current?.focus(); }
  async function invite() {
    const { added, ok } = commit(text);
    input.current?.focus();
    if (!ok || !added.length) return ok;
    const fresh = added.map((c): Person => ({ ...c, role, pending: !team.some((m) => same(m.email, c.email)) }));
    setChips([]);
    setMessage("");
    const who = added.length > 1 ? `${added.length} people` : (added[0].name ?? added[0].email);
    const sent = await run((l) => [...l, ...fresh.filter((f) => !l.some((p) => same(p.email, f.email)))], () => onInvite(fresh, message, notify), `${notify ? "Invited" : "Added"} ${who}`);
    if (!sent) { setChips((c) => [...added, ...c]); setMessage((m) => m || message); }
    return sent;
  }
  function remove(p: Person, i: number, row: Element) {
    const name = p.name ?? p.email, near = (row.nextElementSibling ?? row.previousElementSibling)?.querySelector("select");
    const removed = run((l) => l.filter((x) => x.email !== p.email), () => onRemove(p.email), `Removed ${name}`, () => {
      input.current?.focus();
      /* shown at once, sent when the removal has arrived */
      void run((l) => (l.some((x) => x.email === p.email) ? l : [...l.slice(0, i), p, ...l.slice(i)]), () => removed.then(() => onRestore(p)), `${name} has access again`);
    });
    (near ?? input.current)?.focus();
  }
  async function setAccess(to: Access) {
    if (to.scope === "link" && to.role === "edit") to = { ...to, role: "view" }; /* strangers never get to edit */
    setNext(to);
    setNote(null);
    try { await onAccess(to); } catch (e) { setNote({ text: reason(e), failed: true }); }
    setNext((n) => (n === to ? null : n));
  }
  async function resend(p: Person) {
    setResent((r) => [...r, p.email]);
    setNote({ text: `Invite sent again to ${p.email}` });
    try { await onResend(p.email); } catch (e) { setNote({ text: reason(e), failed: true }); setResent((r) => r.filter((x) => x !== p.email)); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setNote({ text: `Your browser did not allow copying. The link is ${link}`, failed: true }); }
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key], last = chips.at(-1);
    if (step && options.length) setAt((at + step + options.length) % options.length);
    else if (e.key === "Enter") { if (options[at]) pick(options[at]); else if (q) commit(text); else void invite(); }
    else if (e.key === "Escape" && options.length) setShut(true);
    else if (e.key === "Backspace" && !text && last) { if (armed) drop(last.email); else setArmed(true); }
    else return;
    e.preventDefault();
  }
  const roleSelect = (value: Role, label: string, onChange: (role: Role) => void, not?: Role) => (
    <select value={value} aria-label={label} onChange={(e) => onChange(e.target.value as Role)}>{(Object.keys(roles) as Role[]).filter((r) => r !== not).map((r) => <option key={r} value={r}>{roles[r]}</option>)}</select>
  );
  const scopes = { none: "Restricted", ...(orgName ? { org: `Anyone at ${orgName}` } : null), link: "Anyone with the link" };
  const row = (who: { email: string; name?: string; pending?: boolean; you?: boolean }, name: ReactNode = who.name) => (
    <><Picture name={who.name} /><div className="uv-shar-who"><b>{name ?? who.email}{who.you ? " (you)" : ""}</b>{who.name ? <small>{who.email}</small> : null}{who.pending ? <small data-wrap><i />Invite pending · <button type="button" disabled={resent.includes(who.email)} onClick={() => resend(who as Person)}>{resent.includes(who.email) ? "Sent again" : "Resend"}</button></small> : null}</div></>
  );

  return (
    <>
      <style href="uv-share-dialog" precedence="medium">{css}</style>
      <dialog ref={dialog} className="uv-shar" aria-labelledby={`${id}-title`} onClose={(e) => !e.currentTarget.open && onOpenChange(false)} onPointerDown={(e) => e.target === e.currentTarget && onOpenChange(false)}>
        <div className="uv-shar-top">
          <h2 id={`${id}-title`}>Share “{title}”</h2>
          <button type="button" className="uv-shar-x" aria-label="Close" onClick={() => onOpenChange(false)}><Icon d={cross} /></button>
        </div>
        <div className="uv-shar-body">
          <div className="uv-shar-inv">
            <div className="uv-shar-field" data-bad={!!bad || undefined} onClick={(e) => e.target === e.currentTarget && input.current?.focus()}>
              {chips.map((c, i) => (
                <span key={c.email} className="uv-shar-chip" data-armed={(armed && i === chips.length - 1) || undefined}><Picture name={c.name} /><span>{c.name ?? c.email}</span><button type="button" aria-label={`Remove ${c.name ?? c.email}`} onClick={() => drop(c.email)}><Icon d={cross} /></button></span>
              ))}
              <input
                ref={input} role="combobox" aria-label="Add people by name or email" aria-autocomplete="list" aria-expanded={!!options.length} aria-controls={`${id}-opts`} aria-activedescendant={options.length ? `${id}-${at}` : undefined}
                aria-invalid={!!bad} aria-describedby={`${id}-bad`} autoComplete="off" spellCheck={false} placeholder={chips.length ? "Add more people" : "Add people by name or email"} value={text} onKeyDown={onKeyDown}
                onChange={(e) => { const v = e.target.value.trimStart(); setArmed(false); setShut(false); setAt(0); if (v.includes("@") && /[\s,;]/.test(v)) commit(v); else { setText(v); setBad(""); } }}
                onBlur={() => { setShut(true); setArmed(false); }} onFocus={() => setShut(false)}
              />
              <div className="uv-shar-opts" id={`${id}-opts`} role="listbox" aria-label="Suggestions" hidden={!options.length}>
                {options.map((o, i) => {
                  const from = o.name ? hit(o.name, q) : -1;
                  return (
                    <div key={o.email} id={`${id}-${i}`} className="uv-shar-row" role="option" aria-selected={i === at} onPointerMove={() => i !== at && setAt(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
                      {row(o, o.name ? (from < 0 ? o.name : <>{o.name.slice(0, from)}<mark>{o.name.slice(from, from + q.length)}</mark>{o.name.slice(from + q.length)}</>) : `Invite ${o.email}`)}
                    </div>
                  );
                })}
              </div>
            </div>
            {roleSelect(role, "Access for the people you invite", setRole)}
            <button type="button" className="uv-shar-btn" data-main disabled={!chips.length && !valid.test(q)} onClick={invite}>Invite{chips.length > 1 ? ` ${chips.length}` : ""}</button>
          </div>
          <p className="uv-shar-bad" id={`${id}-bad`} role="alert" hidden={!bad}>{bad}</p>
          <span className="uv-shar-vh" aria-live="polite">{armed && chips.length ? `${chips.at(-1)!.name ?? chips.at(-1)!.email} selected. Press Backspace again to remove.` : ""}</span>
          {chips.length ? (
            <div className="uv-shar-more">
              <textarea aria-label="Message" placeholder="Add a message (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
              <label><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />Notify people by email</label>
            </div>
          ) : null}
          <h3 id={`${id}-people`}>People with access <small>{shown.length}</small></h3>
          <ul aria-labelledby={`${id}-people`}>
            {shown.map((p, i) => (
              <li key={p.email} className={people.some((x) => x.email === p.email) ? "uv-shar-row" : "uv-shar-row uv-shar-new"}>
                {row(p)}
                {p.role === "owner" ? <small>Owner</small> : (
                  <>
                    {roleSelect(p.role, `Access for ${p.name ?? p.email}`, (r) => void run((l) => l.map((x) => (x.email === p.email ? { ...x, role: r } : x)), () => onRole(p.email, r), `${p.name ?? p.email} ${roles[r].toLowerCase()}`))}
                    <button type="button" className="uv-shar-x" aria-label={`Remove ${p.name ?? p.email}`} title="Remove access" onClick={(e) => remove(p, i, e.currentTarget.closest("li")!)}><Icon d={cross} /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <h3>General access</h3>
          <div className="uv-shar-row">
            <span className="uv-shar-pic" aria-hidden="true" style={{ none: undefined, org: { background: "#eef1f9", color: "var(--_a)" }, link: { background: "#e3f0e8", color: "var(--_ok)" } }[now.scope]}><Icon d={icons[now.scope]} /></span>
            <div className="uv-shar-who">
              <select value={now.scope} aria-label="General access" onChange={(e) => setAccess({ ...now, scope: e.target.value as Access["scope"] })}>{Object.entries(scopes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
              <small data-wrap>{now.scope === "none" ? "Only people with access can open the link" : `${now.scope === "org" ? `Everyone at ${orgName}` : "Everyone on the internet"} with the link ${roles[now.role].toLowerCase()}`}</small>
            </div>
            {now.scope === "none" ? null : roleSelect(now.role, "Access with the link", (r) => setAccess({ ...now, role: r }), now.scope === "link" ? "edit" : undefined)}
          </div>
        </div>
        <div className="uv-shar-note" role="status">{note && !note.failed ? <>{note.text}{note.undo ? <button type="button" onClick={note.undo}>Undo</button> : null}</> : null}</div>
        <div className="uv-shar-note" role="alert">{note?.failed ? note.text : null}</div>
        <div className="uv-shar-foot">
          <button type="button" className="uv-shar-btn" data-done={copied || undefined} onClick={copy}><Icon key={String(copied)} d={copied ? tick : chain} /><span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span></button>
          {/* people still waiting in the field are invited first, and the dialog stays if that fails */}
          <button type="button" className="uv-shar-btn" data-main onClick={async () => { if (await invite()) onOpenChange(false); }}>Done</button>
        </div>
      </dialog>
    </>
  );
}

/* invented people and addresses */
const team: Teammate[] = ["Hana Kobayashi", "Lucía Fernández", "Mateo Rossi", "Sofia Petrova", "Inês Duarte", "Tomás Lindqvist", "Priya Raman"].map((name) => ({ name, email: `${lower(name).replace(" ", ".")}@inkwell.example` }));

export default function ShareDialogExample() {
  const [open, setOpen] = useState(false);
  const [access, setAccess] = useState<Access>({ scope: "none", role: "view" });
  const [people, setPeople] = useState<Person[]>([
    { name: "Amara Nwosu", email: "amara.nwosu@inkwell.example", role: "owner", you: true },
    { ...team[5], role: "edit" },
    { ...team[6], role: "comment" },
    { name: "Kenji Watanabe", email: "kenji@northfold.example", role: "view", pending: true },
  ]);
  /* stands in for your server; the address offline@… fails, to show what happens */
  const server = async (then: () => void, fail = false) => { await new Promise((r) => setTimeout(r, 500)); if (fail) throw new Error("You are offline. Nobody was invited."); then(); };
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: 300, borderRadius: 16, background: "#f3f1ec" }}>
      <button type="button" onClick={() => setOpen(true)} style={{ height: 44, padding: "0 20px", border: 0, borderRadius: 10, background: "#1f3b8f", color: "#fff", font: "500 15px system-ui, sans-serif", cursor: "pointer" }}>Share</button>
      <ShareDialog
        open={open} onOpenChange={setOpen} title="Q3 launch plan" link="https://inkwell.example/d/q3-launch-plan" people={people} team={team} access={access} orgName="Inkwell"
        onInvite={(added) => server(() => setPeople((l) => [...l, ...added]), added.some((p) => p.email.startsWith("offline")))}
        onRole={(email, role) => server(() => setPeople((l) => l.map((p) => (p.email === email ? { ...p, role } : p))))}
        onRemove={(email) => server(() => setPeople((l) => l.filter((p) => p.email !== email)))}
        onRestore={(person) => server(() => setPeople((l) => [...l, person]))}
        onResend={() => server(() => {})}
        onAccess={(to) => server(() => setAccess(to))}
      />
    </div>
  );
}
