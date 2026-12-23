"use client";

/**
 * Empty states. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <EmptyState art={<ProjectsArt />} title="No projects yet" action={{ label: "Create project", onClick: create }}>A project keeps a plan and its files in one place.</EmptyState>
 *
 * If `onClick` returns a promise the button waits for it, and shows the message if it fails. The six drawings
 * (Projects, Search, Inbox, Offline, Access, Upload) are plain SVG components that also work alone. They drift, and lean toward the pointer
 * inside an EmptyState. Keep the ones you use and delete the rest.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

const css = `
.uv-empty, .uv-empty * { box-sizing: border-box; }
.uv-empty { --_soft: #55504a; --_line: #d3ccbe; display: flex; flex-direction: column; align-items: center; width: 100%; padding: 24px 16px 32px; color: var(--uv-ink, #22201d); font: 14px/22px "Avenir Next", "Segoe UI", system-ui, sans-serif; text-align: center; animation: uv-empty-in .26s ease-out; }
@keyframes uv-empty-in { from { opacity: 0; transform: translateY(6px); } }
.uv-empty > svg { flex: none; width: 216px; max-width: 100%; margin-bottom: 12px; }
.uv-empty :is(h1, h2, h3, h4) { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -.01em; text-wrap: balance; overflow-wrap: anywhere; outline: 0; }
.uv-empty-body { max-width: 400px; margin-top: 6px; color: var(--_soft); text-wrap: pretty; }
.uv-empty button { margin: 0; border: 0; background: none; color: inherit; font: inherit; font-weight: 500; cursor: pointer; }
.uv-empty button:focus-visible { outline: 2px solid #a4461a; outline-offset: 2px; }
.uv-empty ul { width: 100%; max-width: 380px; margin: 16px 0 0; padding: 0; border-top: 1px solid var(--_line); list-style: none; text-align: start; }
.uv-empty li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; padding: 5px 2px; border-bottom: 1px solid var(--_line); color: var(--_soft); font-size: 13px; }
.uv-empty li button { min-height: 28px; padding: 0; color: #a4461a; font-size: 14px; text-align: start; text-decoration: underline; text-underline-offset: 3px; }
.uv-empty-acts { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 20px; }
.uv-empty-acts button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 8px 16px; border: 1px solid var(--_line); border-radius: var(--uv-radius, 8px); background: var(--uv-surface, #fffdf8); transition: background .15s; }
.uv-empty-acts button:hover { background: #efebe3; }
.uv-empty-acts button[data-main] { border-color: transparent; background: var(--uv-ink, #22201d); color: var(--uv-surface, #fffdf8); }
.uv-empty-acts button[data-main]:hover { background: color-mix(in srgb, var(--uv-ink, #22201d) 86%, #fff); }
.uv-empty-acts button[aria-disabled="true"] { opacity: .75; cursor: default; }
.uv-empty-acts i { width: 14px; height: 14px; border: 2px solid; border-inline-start-color: transparent; border-radius: 50%; animation: uv-empty-turn .8s linear infinite; }
@keyframes uv-empty-turn { to { transform: rotate(1turn); } }
.uv-empty-error { margin: 0; color: #a3381a; font-size: 13px; }
.uv-empty-error:not(:empty) { margin-top: 12px; }
.uv-empty-note { margin-top: 16px; color: #6b655c; font-size: 13px; }
.uv-empty kbd { display: inline-block; min-width: 20px; padding: 0 5px; border: 1px solid var(--_line); border-bottom-width: 2px; border-radius: 5px; background: var(--uv-surface, #fffdf8); font: 500 11px/17px inherit; }
.uv-empty-art { --_ink: var(--uv-ink, #22201d); --_paper: var(--uv-surface, #fffdf8); --_a: var(--uv-accent, #ec8143); display: block; overflow: visible; fill: none; stroke: var(--_ink); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.uv-empty-p { fill: var(--_paper); }
.uv-empty-s { fill: #ebe4d6; }
.uv-empty-a { fill: var(--_a); }
.uv-empty-t { stroke: #dbd2c2; stroke-width: 5; }
.uv-empty-d { stroke-dasharray: .5 6; }
.uv-empty-l { transform: translate(calc(var(--_px, 0) * var(--_by) * 8px), calc(var(--_py, 0) * var(--_by) * 5px)); transition: transform .5s cubic-bezier(.2, .7, .2, 1); }
/* each drawing has one or two parts that drift: how far, how much they turn, how long it takes */
.uv-empty-m { transform-box: fill-box; transform-origin: var(--_from, center); animation: uv-empty-drift var(--_s) ease-in-out infinite alternate; }
@keyframes uv-empty-drift { to { transform: translate(var(--_x, 0), var(--_y, 0)) rotate(var(--_r, 0deg)); } }
.uv-empty-plug, .uv-empty-sparks, .uv-empty-pins { transition: transform .5s cubic-bezier(.2, .7, .2, 1), opacity .2s, fill .2s; }
[data-on] .uv-empty-plug { transform: translateX(22px); }
[data-on] .uv-empty-sparks { opacity: 0; }
[data-on] .uv-empty-pins { fill: var(--_a); }
@media (prefers-reduced-motion: reduce) { .uv-empty, .uv-empty-art *, .uv-empty-acts * { animation: none; transition: none; } .uv-empty-l { transform: none; } }
`;
const Styles = () => <style href="uv-empty-states" precedence="medium">{css}</style>;

export type EmptyAction = { label: string; onClick: () => unknown; icon?: ReactNode };

export function EmptyState({
  art, title, children, action, secondary, suggestions, note, level = 2,
}: {
  art?: ReactNode;
  title: ReactNode;
  /** what happened and what to do about it */
  children?: ReactNode;
  action?: EmptyAction;
  secondary?: EmptyAction;
  /** smaller ways out, each with a few words on why */
  suggestions?: { label: string; hint?: string; onClick: () => void }[];
  note?: ReactNode;
  /** of the heading, to fit your page */
  level?: 1 | 2 | 3 | 4;
}) {
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const inside = useRef(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const Heading = `h${level}` as const;

  /* the new state may not have the button that had the focus: carry on from its title */
  useEffect(() => {
    if (inside.current && document.activeElement === document.body) heading.current!.focus({ preventScroll: true });
  }, [title]);

  async function run(a: EmptyAction) {
    if (busy) return;
    setError("");
    setBusy(a.label);
    try {
      await a.onClick();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy("");
    }
  }
  function lean(e: PointerEvent) {
    if (e.pointerType === "touch" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = (root.current!.querySelector(".uv-empty-art") ?? root.current!).getBoundingClientRect();
    const by = (distance: number, reach: number) => Math.max(-1, Math.min(1, distance / reach)).toFixed(3);
    root.current!.style.setProperty("--_px", by(e.clientX - box.left - box.width / 2, 260));
    root.current!.style.setProperty("--_py", by(e.clientY - box.top - box.height / 2, 200));
  }
  function rest() {
    root.current!.style.removeProperty("--_px");
    root.current!.style.removeProperty("--_py");
  }
  const button = (a: EmptyAction, main?: boolean) => (
    /* aria-disabled, not disabled: a disabled button would drop the focus */
    <button type="button" data-main={main} aria-disabled={!!busy} onClick={() => run(a)}>{busy === a.label ? <i aria-hidden="true" /> : a.icon}{a.label}</button>
  );

  return (
    <div className="uv-empty" ref={root} onFocus={() => { inside.current = true; }} onBlur={() => { inside.current = false; }} onPointerMove={lean} onPointerLeave={rest}>
      <Styles />
      {art}
      <Heading ref={heading} tabIndex={-1}>{title}</Heading>
      {children ? <div className="uv-empty-body">{children}</div> : null}
      {suggestions?.length ? <ul role="list">{suggestions.map((s) => <li key={s.label}><button type="button" onClick={s.onClick}>{s.label}</button>{s.hint}</li>)}</ul> : null}
      {action || secondary ? <div className="uv-empty-acts">{action ? button(action, true) : null}{secondary ? button(secondary) : null}</div> : null}
      <p className="uv-empty-error" role="status">{error}</p>
      {note ? <div className="uv-empty-note">{note}</div> : null}
    </div>
  );
}

/* the drawings: Layer leans, further when it is nearer to you; Drift never quite sits still */
const Art = ({ on, children }: { on?: boolean; children: ReactNode }) => <svg className="uv-empty-art" viewBox="0 0 240 160" width="216" height="144" data-on={on || undefined} aria-hidden="true"><Styles />{children}</svg>;
const Layer = ({ by, children }: { by: number; children: ReactNode }) => <g className="uv-empty-l" style={{ "--_by": by } as CSSProperties}>{children}</g>;
const Drift = ({ x = 0, y = 0, turn = 0, seconds, from, children }: { x?: number; y?: number; turn?: number; seconds: number; from?: string; children: ReactNode }) => <g className="uv-empty-m" style={{ "--_x": `${x}px`, "--_y": `${y}px`, "--_r": `${turn}deg`, "--_s": `${seconds}s`, "--_from": from } as CSSProperties}>{children}</g>;
const Ground = () => <path d="M34 140h120M164 140h12M186 140h20" />;

/** A drawer being filled: nothing has been made yet. */
export const ProjectsArt = () => (
  <Art>
    <Ground />
    <Layer by={0.25}><path className="uv-empty-s" d="M60 58h34a3 3 0 0 1 2.4 1.2L102 66h74a4 4 0 0 1 4 4v66H60z" /></Layer>
    <Layer by={0.6}><Drift y={-1} turn={-1.5} seconds={3}><g transform="rotate(-5 120 72)"><rect className="uv-empty-p" x="76" y="38" width="88" height="66" rx="3" /><path className="uv-empty-d" d="M88 88c9-13 19 3 29-9s18-6 25-17" /><circle className="uv-empty-a" cx="143" cy="61" r="5" /><path className="uv-empty-t" d="M88 50h28" /></g></Drift></Layer>
    <Layer by={0.15}><path className="uv-empty-p" d="M52 86h136l-9 50H61z" /><path d="M106 110h28" /></Layer>
    <Layer by={1}><Drift x={2} y={3} turn={-2} seconds={1.8} from="0 100%"><g transform="translate(193 16) rotate(135)"><rect className="uv-empty-p" y="-5.5" width="44" height="11" rx="1" /><path d="M10-5.5v11" /><path className="uv-empty-p" d="M44-5.5 57 0 44 5.5z" /><rect className="uv-empty-a" x="-9" y="-5.5" width="9" height="11" rx="2.5" /></g></Drift></Layer>
  </Art>
);

/** A lens over pages: nothing matched. */
export const SearchArt = () => (
  <Art>
    <Ground />
    <Layer by={0.2}><rect className="uv-empty-s" x="54" y="54" width="104" height="74" rx="7" /></Layer>
    <Layer by={0.45}><rect className="uv-empty-p" x="68" y="40" width="108" height="76" rx="7" /><path className="uv-empty-t" d="M84 62h52M84 78h72M84 94h38" /></Layer>
    <Layer by={1.3}><Drift x={-7} y={-2} turn={-3} seconds={2.7}><path d="M166 112l17 17" style={{ strokeWidth: 13 }} /><path d="M166 112l17 17" style={{ stroke: "var(--_a)", strokeWidth: 8 }} /><circle className="uv-empty-p" cx="148" cy="94" r="25" fillOpacity=".92" /><path className="uv-empty-d" d="M140 94h16" /><path d="M134 84a16 16 0 0 1 9-6" /></Drift></Layer>
  </Art>
);

/** The sun going down in an empty tray: all done. */
export const InboxArt = () => (
  <Art>
    <path d="M30 140h40M80 140h96M186 140h24" />
    <Layer by={0.25}><Drift y={-5} seconds={3.5}><circle className="uv-empty-a" cx="120" cy="96" r="30" /><path d="M120 52v-8M92 64l-5-6M148 64l5-6M80 88h-8M160 88h8" /></Drift></Layer>
    <Layer by={0.55}><path className="uv-empty-p" d="M60 104h120l-11 36H71z" /><path d="M94 104c0 9 5 15 12 15h28c7 0 12-6 12-15" /></Layer>
    <Layer by={1.2}><path className="uv-empty-d" d="M136 72c14-10 26-14 42-22" /><Drift x={4} y={-4} turn={4} seconds={2.4}><path className="uv-empty-p" d="M178 50 206 38l-10 26-7-9z" /><path d="M189 55 206 38" /></Drift></Layer>
  </Art>
);

/** A plug out of its socket. `connected` pushes it in. */
export const OfflineArt = ({ connected }: { connected?: boolean }) => (
  <Art on={connected}>
    <path d="M34 140h70M114 140h92" />
    <Layer by={0.7}><g className="uv-empty-plug"><Drift y={connected ? 0 : -1} turn={connected ? 0 : -3} seconds={1.9} from="0 50%"><path d="M20 124c26 0 30-30 62-30" /><rect className="uv-empty-a" x="82" y="80" width="34" height="28" rx="6" /><path d="M92 88v12M116 88h13M116 100h13" /></Drift></g></Layer>
    <Layer by={0.6}><path className="uv-empty-sparks" d="M138 76l4 5M141 94h6M138 112l4-5" /></Layer>
    <Layer by={0.25}><rect className="uv-empty-p" x="154" y="62" width="52" height="64" rx="10" /><path className="uv-empty-s uv-empty-pins" d="M160 84h10v5h-10zM160 96h10v5h-10z" /><circle cx="192" cy="72" r="2.5" /><circle cx="192" cy="116" r="2.5" /></Layer>
  </Art>
);

/** A closed door and its key: you need to ask. */
export const AccessArt = () => (
  <Art>
    <Ground />
    <Layer by={0.2}><path className="uv-empty-s" d="M80 140V30h80v110" /></Layer>
    <Layer by={0.4}><rect className="uv-empty-p" x="88" y="38" width="64" height="102" /><rect x="98" y="48" width="44" height="30" rx="2" /><path className="uv-empty-t" d="M98 92h24" /><circle cx="141" cy="96" r="3.5" /><path d="M141 106v8M141 106v.1" /></Layer>
    <Layer by={1.1}><Drift y={-2} turn={-8} seconds={2.2}><circle className="uv-empty-a" cx="182" cy="68" r="11" /><circle className="uv-empty-p" cx="182" cy="68" r="3.5" /><path d="M193 68h24M209 68v7M215 68v9" /></Drift></Layer>
  </Art>
);

/** A page whose upload broke off. `busy` mends the bar while it tries again. */
export const UploadArt = ({ busy }: { busy?: boolean }) => (
  <Art on={busy}>
    <Layer by={0.15}><rect className="uv-empty-s" x="56" y="146" width="128" height="6" rx="3" /><g className="uv-empty-sparks"><path d="M58 149h78" style={{ stroke: "var(--_a)", strokeWidth: 4 }} /><path d="M137 142l4 4-4 4 4 4" /></g></Layer>
    <Layer by={0.4}><path className="uv-empty-p" d="M82 26h50l22 22v84H82z" /><path className="uv-empty-s" d="M132 26v22h22" /><path className="uv-empty-t" d="M96 64h40M96 78h44M96 92h30" /></Layer>
    <Layer by={1}><circle className="uv-empty-p" cx="156" cy="116" r="20" /><Drift y={-3} seconds={1.1}><path d="M156 126v-12M148.5 115.5 156 108l7.5 7.5" /></Drift></Layer>
  </Art>
);

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const RETRY = "M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5";

/* one invented team app in six moments; every name and file is a sample */
export default function EmptyStatesExample() {
  const [tab, setTab] = useState("Projects");
  const [did, setDid] = useState("");
  const [tries, setTries] = useState(0);
  const [asked, setAsked] = useState(false);
  const [sending, setSending] = useState(false);
  const say = (text: string) => () => setDid(text);
  const online = tries > 1;

  const states: Record<string, ReactNode> = {
    Projects: (
      <EmptyState art={<ProjectsArt />} title="No projects yet" action={{ label: "Create project", icon: <Icon d="M12 5v14M5 12h14" />, onClick: say("Opened a new project") }} secondary={{ label: "Start from a template", onClick: say("Opened the templates") }} note={<>You can also press <kbd>N</kbd> anywhere.</>}>
        A project keeps a plan, its files and the people working on it in one place. Start one for whatever your team is doing next.
      </EmptyState>
    ),
    Search: (
      <EmptyState
        art={<SearchArt />} title="No results for “finanse roadmap”" action={{ label: "Clear search", onClick: say("Cleared the search") }}
        suggestions={[{ label: "Search for “finance roadmap”", hint: "“finanse” may be misspelled", onClick: say("Searched for “finance roadmap”") }, { label: "Search every team", hint: "not just Design", onClick: say("Searched every team") }]}
      >
        We looked through projects, docs and people in the Design team. A few things to try:
      </EmptyState>
    ),
    Inbox: <EmptyState art={<InboxArt />} title="Nothing needs you right now" action={{ label: "See what you cleared", onClick: say("Opened the cleared list") }}>Mentions, review requests and tasks assigned to you will land here.</EmptyState>,
    Offline: (
      <EmptyState
        art={<OfflineArt connected={online} />} title={online ? "You’re back online" : "We can’t reach the server"}
        action={online ? undefined : { label: "Try again", icon: <Icon d={RETRY} />, onClick: async () => { await wait(1200); setTries(tries + 1); if (!tries) throw new Error("Still no connection. Check your Wi-Fi, then try again."); } }}
      >
        {online ? "Everything you changed while offline is saved to your team’s workspace." : "Your last 3 edits are saved on this device and will sync as soon as the connection returns."}
      </EmptyState>
    ),
    Access: (
      <EmptyState art={<AccessArt />} title={asked ? "Request sent" : "You don’t have access to this board"} action={asked ? undefined : { label: "Request access", onClick: () => setAsked(true) }} secondary={asked ? { label: "Withdraw request", onClick: () => setAsked(false) } : undefined}>
        {asked ? "We’ll email you as soon as the owner answers." : "It belongs to the Finance team. Ask its owner and you’ll get an email as soon as she decides."}
      </EmptyState>
    ),
    Upload: (
      <EmptyState
        art={<UploadArt busy={sending} />} title={sending ? "Uploading site-survey.pdf" : "site-survey.pdf didn’t upload"}
        action={{ label: "Retry upload", icon: <Icon d={RETRY} />, onClick: async () => { setSending(true); await wait(1800); setSending(false); throw new Error("The folder is full. Free some space, then retry."); } }}
      >
        {sending ? "Keep this tab open until it finishes." : "The connection dropped at 64%. Nothing was saved, and the file is still on your computer."}
      </EmptyState>
    ),
  };
  return (
    <div style={{ padding: 16, borderRadius: 16, background: "#e9e5dc", color: "#22201d", font: '14px/1.5 "Avenir Next", "Segoe UI", system-ui, sans-serif' }}>
      <div role="group" aria-label="Show" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4, marginBottom: 12 }}>
        {Object.keys(states).map((k) => <button key={k} type="button" aria-pressed={k === tab} onClick={() => { setTab(k); setDid(""); }} style={{ minHeight: 36, padding: "0 12px", border: 0, borderRadius: 7, background: k === tab ? "#fbfaf7" : "none", color: "inherit", font: "inherit", fontWeight: 500, cursor: "pointer" }}>{k}</button>)}
      </div>
      <div style={{ display: "grid", alignItems: "center", minHeight: 430, borderRadius: 12, background: "#fbfaf7" }}><div key={tab}>{states[tab]}</div></div>
      <p role="status" style={{ minHeight: 21, margin: "10px 0 0", textAlign: "center" }}>{did}</p>
    </div>
  );
}
