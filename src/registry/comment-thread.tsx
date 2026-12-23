"use client";

/**
 * Comment thread. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <CommentThread comments={comments} people={["Hana", "Teo"]} now={now} onSend={(text, parentId) => api.add(text, parentId)} onLike={…} onEdit={…} onDelete={…} onRestore={…} />
 *
 * You own `comments`: update them inside each callback, before its promise resolves. Until then the
 * change is already on screen. If the promise rejects the change is taken back, the error's message is
 * shown, and what was typed stays. A deleted comment keeps its place with `deleted: true`, for its replies.
 */
import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";

const css = `
.uv-cthr, .uv-cthr * { box-sizing: border-box; }
.uv-cthr { --_a: var(--uv-accent, #0b6e85); --_on: var(--uv-on, #fff); --_card: var(--uv-surface, #fff); --_ink: var(--uv-ink, #14262d); --_r: var(--uv-radius, 10px); --_soft: #526c76; --_line: #c9dce2; --_hot: #bd3620; container-type: inline-size; color: var(--_ink); font-size: 15px; line-height: 1.5; }
.uv-cthr button { margin: 0; padding: 5px 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer; }
.uv-cthr p { margin: 0; }
.uv-cthr button:focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-cthr-top { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 12px; margin-bottom: 12px; }
.uv-cthr-top h2 { margin: 0; font-size: 23px; font-weight: 600; }
.uv-cthr-top > div { display: flex; gap: 12px; }
.uv-cthr-top button { color: var(--_soft); }
.uv-cthr-top button[aria-pressed="true"] { color: var(--_ink); text-decoration: underline 2px; text-underline-offset: 5px; }
.uv-cthr-box { position: relative; border: 1px solid #7a9ca8; border-radius: var(--_r); background: var(--_card); }
.uv-cthr-box:focus-within { border-color: var(--_a); box-shadow: 0 0 0 1px var(--_a); }
.uv-cthr-box textarea { display: block; width: 100%; min-height: 40px; max-height: 260px; margin: 0; padding: 11px 14px 0; border: 0; outline: 0; background: none; color: inherit; font: inherit; resize: none; field-sizing: content; }
.uv-cthr-box textarea::placeholder { color: #69757a; opacity: 1; }
.uv-cthr-box > div:last-child { display: flex; align-items: center; justify-content: flex-end; gap: 4px; padding: 4px 8px 8px 14px; color: var(--_soft); font-size: 13px; }
.uv-cthr-box > div:last-child > span { flex: 1; }
.uv-cthr-box > div:last-child button { min-height: 34px; padding: 0 15px; border-radius: calc(var(--_r) - 3px); }
.uv-cthr-box .uv-cthr-send { background: var(--_a); color: var(--_on); font-weight: 600; }
.uv-cthr-send:disabled { opacity: .4; cursor: default; }
.uv-cthr-at { position: absolute; z-index: 5; inset-inline-start: 12px; top: 100%; min-width: 190px; max-width: calc(100% - 24px); padding: 4px; border-radius: 8px; background: var(--_ink); color: #fff; }
.uv-cthr-at div { padding: 7px 10px; border-radius: 5px; cursor: pointer; }
.uv-cthr-at [aria-selected="true"] { background: var(--_a); color: var(--_on); }
.uv-cthr-list { margin-top: 18px; }
.uv-cthr-c { position: relative; padding-top: 12px; padding-inline-start: 50px; }
.uv-cthr-c .uv-cthr-c { padding-inline-start: 42px; }
.uv-cthr-pic { position: absolute; inset-inline-start: 0; top: 14px; display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #a9bcc3; color: #fff; font-weight: 600; }
.uv-cthr-c .uv-cthr-c > .uv-cthr-pic { width: 28px; height: 28px; font-size: 13px; }
.uv-cthr .uv-cthr-line { position: absolute; inset-inline-start: 6px; top: 54px; bottom: 0; width: 24px; padding: 0; }
.uv-cthr-c .uv-cthr-c > .uv-cthr-line { inset-inline-start: 2px; top: 46px; }
.uv-cthr-line::before { content: ""; position: absolute; inset: 0 11px; background: var(--_line); transition: background .15s; }
.uv-cthr-line:hover::before { background: var(--_a); }
.uv-cthr-who { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; color: var(--_soft); font-size: 13px; }
.uv-cthr-who b { color: var(--_ink); font-size: 15px; font-weight: 600; }
.uv-cthr-who em { color: var(--_a); font-style: normal; }
.uv-cthr-txt { overflow-wrap: anywhere; white-space: pre-wrap; }
.uv-cthr-txt code { padding: 1px 5px; border-radius: 4px; background: #dbe9ee; font-size: 13px; }
.uv-cthr-txt span { color: var(--_a); font-weight: 600; }
.uv-cthr-act { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; min-height: 31px; color: var(--_soft); font-size: 14px; }
.uv-cthr-act button:hover { color: var(--_ink); text-decoration: underline; text-underline-offset: 3px; }
.uv-cthr-act .uv-cthr-like { display: flex; align-items: center; gap: 6px; }
.uv-cthr-like svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; transition: transform .25s cubic-bezier(.3, 1.8, .5, 1); }
.uv-cthr-act .uv-cthr-like[aria-pressed="true"] { color: var(--_hot); }
.uv-cthr-like[aria-pressed="true"] svg { fill: currentColor; transform: scale(1.15); }
.uv-cthr-gone { color: var(--_soft); font-style: italic; }
.uv-cthr-gone button { color: var(--_a); font-style: normal; text-decoration: underline; }
.uv-cthr-bad { color: #a92f1b; font-size: 14px; }
.uv-cthr-c > .uv-cthr-box { margin-top: 8px; }
.uv-cthr-new > :not(.uv-cthr-pic) { animation: uv-cthr-in .5s; }
@keyframes uv-cthr-in { from { opacity: 0; transform: translateY(8px); } }
/* long arguments stop moving inwards before the text runs out of room */
.uv-cthr-c .uv-cthr-c .uv-cthr-c .uv-cthr-c .uv-cthr-c { margin-inline-start: -42px; }
@container (max-width: 420px) { .uv-cthr-c .uv-cthr-c .uv-cthr-c .uv-cthr-c { margin-inline-start: -42px; } }
@media (prefers-reduced-motion: reduce) { .uv-cthr *, .uv-cthr *::before { animation: none !important; transition: none !important; } }
`;

export type Comment = {
  id: string;
  by: string;
  at: Date;
  /** plain text; **bold**, `code` and @names are formatted */
  text: string;
  likes: number;
  /** liked by the reader, and counted in `likes` */
  liked?: boolean;
  /** written by the reader, who may edit and delete it */
  mine?: boolean;
  edited?: boolean;
  deleted?: boolean;
  /** a few words beside the name, such as "Author" */
  note?: string;
  replies?: Comment[];
};
type Props = {
  comments: Comment[];
  /** who can be mentioned with @ */
  people?: string[];
  /** the time that "5 min ago" counts from */
  now: Date;
  /** the reader's name, for a comment that is still being sent */
  me?: string;
  placeholder?: string;
  locale?: string;
  /** `parentId` is null for a comment that is not a reply */
  onSend: (text: string, parentId: string | null) => Promise<unknown>;
  onLike: (id: string, liked: boolean) => Promise<unknown>;
  onEdit: (id: string, text: string) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  onRestore: (id: string) => Promise<unknown>;
};
type Draft = { key: number; parent: string | null; text: string; error?: string };
type Patch = { id: string; set: Partial<Comment> };
type Thread = Omit<Required<Props>, "comments" | "onSend" | "placeholder"> & {
  newest: boolean;
  drafts: Draft[];
  send: (draft: Omit<Draft, "key"> & { key?: number }) => void;
  discard: (draft: Draft) => void;
  /** shows `set` until `work` settles, then gives an error message or "" */
  patch: (patch: Patch, work: Promise<unknown>) => Promise<string>;
};

const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";
const count = (list: Comment[]): number => list.reduce((n, c) => n + (c.deleted ? 0 : 1) + count(c.replies ?? []), 0);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/* your own like is left out, so liking a comment never moves it from under the pointer */
const score = (c: Comment) => c.likes - (c.liked ? 1 : 0);
const order = (list: Comment[], newest: boolean) => [...list].sort((a, b) => (newest ? +b.at - +a.at : score(b) - score(a)));

function ago(at: Date, now: Date, locale: string) {
  const m = Math.max(0, Math.floor((+now - +at) / 60000));
  const f = new Intl.RelativeTimeFormat(locale, { style: "short", numeric: "auto" });
  return m < 1 ? f.format(0, "second") : m < 60 ? f.format(-m, "minute") : m < 1440 ? f.format(-Math.floor(m / 60), "hour") : f.format(-Math.floor(m / 1440), "day");
}

function rich(text: string, people: string[]): ReactNode[] {
  /* longest name first, so "Hana Haddad" is not cut short at "Hana" */
  const names = [...people].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const mention = names.length ? `|(?<![\\p{L}\\p{N}])@(?:${names.join("|")})(?![\\p{L}\\p{N}])` : "";
  return text.split(new RegExp(`(\`[^\`]+\`|\\*\\*[^*]+\\*\\*${mention})`, "u")).map((part, i) =>
    i % 2 === 0 ? part : part[0] === "`" ? <code key={i}>{part.slice(1, -1)}</code> : part[0] === "*" ? <b key={i}>{part.slice(2, -2)}</b> : <span key={i}>{part}</span>,
  );
}

const inks = ["#b4532a", "#4d5fa8", "#7a4a86", "#2f7d59", "#0b6e85", "#8a5a12"];
const Picture = ({ name }: { name: string }) => <span className="uv-cthr-pic" aria-hidden="true" style={name ? { background: inks[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % inks.length] } : undefined}>{[...name][0]}</span>;

export function CommentThread({ comments, people = [], me = "You", placeholder = "Say something kind or useful", locale = "en", onSend, ...rest }: Props) {
  const [newest, setNewest] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [patches, setPatches] = useState<Patch[]>([]);
  const next = useRef(0);

  const discard = (d: Draft) => setDrafts((list) => list.filter((x) => x.key !== d.key));
  /* a new comment, or one that failed and is tried again */
  async function send({ key = ++next.current, text, parent }: Parameters<Thread["send"]>[0]) {
    const draft = { key, text, parent };
    discard(draft);
    setDrafts((list) => [...list, draft]);
    try {
      await onSend(text, parent);
      discard(draft);
    } catch (e) {
      setDrafts((list) => list.map((x) => (x === draft ? { ...x, error: reason(e) } : x)));
    }
  }
  async function patch(p: Patch, work: Promise<unknown>) {
    setPatches((list) => [...list, p]);
    try { await work; return ""; } catch (e) { return reason(e); } finally { setPatches((list) => list.filter((x) => x !== p)); }
  }
  const patched = (list: Comment[]): Comment[] =>
    list.map((c) => ({ ...patches.reduce((x, p) => (p.id === c.id ? { ...x, ...p.set } : x), c), replies: patched(c.replies ?? []) }));

  const shown = patches.length ? patched(comments) : comments;
  const total = count(shown) + drafts.filter((d) => !d.error).length;
  const thread: Thread = { people, me, locale, newest, drafts, send, discard, patch, ...rest };
  return (
    <div className="uv-cthr">
      <style href="uv-comment-thread" precedence="medium">{css}</style>
      <div className="uv-cthr-top">
        <h2 aria-live="polite">{plural(total, "comment", "comments")}</h2>
        <div role="group" aria-label="Sort comments">
          <button type="button" aria-pressed={!newest} onClick={() => setNewest(false)}>Best</button>
          <button type="button" aria-pressed={newest} onClick={() => setNewest(true)}>Newest</button>
        </div>
      </div>
      <Box label="Add a comment" action="Comment" placeholder={placeholder} people={people} onSubmit={(text) => { setNewest(true); void send({ text, parent: null }); }} />
      <div className="uv-cthr-list"><Level list={shown} parent={null} thread={thread} /></div>
    </div>
  );
}

function Level({ list, parent, thread }: { list: Comment[]; parent: string | null; thread: Thread }) {
  const toField = (e: MouseEvent) => e.currentTarget.closest(".uv-cthr")?.querySelector("textarea")?.focus();
  const waiting = thread.drafts.filter((d) => d.parent === parent).map((d) => (
    <article key={d.key} className="uv-cthr-c uv-cthr-new">
      <Picture name={thread.me} />
      <div className="uv-cthr-who"><b>{thread.me}</b>{d.error ? "Not sent" : "Sending…"}</div>
      <p className="uv-cthr-txt" dir="auto">{rich(d.text, thread.people)}</p>
      {d.error ? (
        <>
          <p className="uv-cthr-bad" role="alert">{d.error}</p>
          <div className="uv-cthr-act">
            <button type="button" onClick={(e) => { toField(e); thread.send(d); }}>Try again</button>
            <button type="button" onClick={(e) => { toField(e); thread.discard(d); }}>Discard</button>
          </div>
        </>
      ) : null}
    </article>
  ));
  return <>{thread.newest ? waiting : null}{order(list, thread.newest).map((c) => <Item key={c.id} c={c} thread={thread} />)}{thread.newest ? null : waiting}</>;
}

function Item({ c, thread }: { c: Comment; thread: Thread }) {
  const el = useRef<HTMLElement>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const [box, setBox] = useState<"reply" | "edit" | null>(null);
  const [text, setText] = useState(c.text);
  const [folded, setFolded] = useState(false);
  const [error, setError] = useState("");
  const replies = c.replies ?? [], inside = count(replies);

  /* draws the change first, because the control that gets the focus may not exist yet */
  const then = (change: () => void, target: string) => { flushSync(change); el.current?.querySelector<HTMLElement>(`:scope > ${target}`)?.focus(); };
  const act = (name: string) => `.uv-cthr-act [data-do="${name}"]`;
  const field = ".uv-cthr-box textarea";
  /* one after another, so a quick undo never overtakes the delete */
  function save(set: Partial<Comment>, work: () => Promise<unknown>) {
    const turn = queue.current.then(work);
    queue.current = turn.catch(() => {});
    setError("");
    return thread.patch({ id: c.id, set }, turn).then((message) => { setError(message); return message; });
  }
  async function edit(next: string) {
    then(() => setBox(null), act("edit"));
    if (next === c.text) return;
    if (!(await save({ text: next, edited: true }, () => thread.onEdit(c.id, next)))) return;
    /* it failed: open the editor again with what was typed, unless the reader has moved on */
    const here = el.current?.querySelector(`:scope > ${act("edit")}`) === document.activeElement;
    const open = () => { setText(next); setBox("edit"); };
    if (here) then(open, field); else open();
  }

  return (
    <article className="uv-cthr-c" ref={el} aria-label={c.deleted ? "Deleted comment" : `Comment by ${c.by}`}>
      <Picture name={c.deleted ? "" : c.by} />
      {inside && !folded ? <button type="button" className="uv-cthr-line" aria-label={`Hide replies to ${c.deleted ? "deleted comment" : c.by}`} onClick={() => then(() => setFolded(true), act("unfold"))} /> : null}
      {c.deleted ? null : <div className="uv-cthr-who"><b>{c.by}</b>{c.note ? <em>{c.note}</em> : null}<time dateTime={c.at.toISOString()}>{ago(c.at, thread.now, thread.locale)}{c.edited ? ", edited" : ""}</time></div>}
      {c.deleted ? null : box === "edit" ? (
        <Box label="Edit comment" action="Save" initial={text} people={thread.people} onSubmit={edit} onCancel={() => { setError(""); then(() => setBox(null), act("edit")); }} />
      ) : <p className="uv-cthr-txt" dir="auto">{rich(c.text, thread.people)}</p>}
      {box === "edit" && !c.deleted ? null : (
        <div className="uv-cthr-act">
          {c.deleted ? (
            <span className="uv-cthr-gone">Comment deleted. {c.mine ? <button type="button" data-do="undo" onClick={() => { void save({ deleted: false }, () => thread.onRestore(c.id)); then(() => {}, act("delete")); }}>Undo</button> : null}</span>
          ) : (
            <>
              <button type="button" className="uv-cthr-like" aria-pressed={!!c.liked} aria-label={`Like, ${c.likes}`} onClick={() => save({ liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }, () => thread.onLike(c.id, !c.liked))}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2 4.3 4.3 0 0 1 8 2c0 6-8 11-8 11Z" /></svg>{c.likes}
              </button>
              <button type="button" data-do="reply" aria-expanded={box === "reply"} onClick={() => (box ? setBox(null) : then(() => setBox("reply"), field))}>Reply</button>
              {c.mine ? <button type="button" data-do="edit" onClick={() => then(() => { setText(c.text); setBox("edit"); }, field)}>Edit</button> : null}
              {c.mine ? <button type="button" data-do="delete" onClick={() => { void save({ deleted: true }, () => thread.onDelete(c.id)); then(() => setBox(null), act("undo")); }}>Delete</button> : null}
            </>
          )}
          {folded && inside ? <button type="button" data-do="unfold" onClick={() => then(() => setFolded(false), ".uv-cthr-line")}>Show {plural(inside, "reply", "replies")}</button> : null}
        </div>
      )}
      {error ? <p className="uv-cthr-bad" role="alert">{error}</p> : null}
      {box === "reply" && !c.deleted ? <Box label={`Reply to ${c.by}`} action="Reply" placeholder="Write a reply" people={thread.people} onSubmit={(t) => { then(() => { setBox(null); setFolded(false); }, act("reply")); thread.send({ text: t, parent: c.id }); }} onCancel={() => then(() => setBox(null), act("reply"))} /> : null}
      {/* hidden, not removed: a half-written reply survives folding */}
      <div hidden={folded}><Level list={replies} parent={c.id} thread={thread} /></div>
    </article>
  );
}

function Box({ label, action, initial = "", placeholder, people, onSubmit, onCancel }: { label: string; action: string; initial?: string; placeholder?: string; people: string[]; onSubmit: (text: string) => void; onCancel?: () => void }) {
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(initial);
  const [typed, setTyped] = useState<string | null>(null); /* the letters after @, while a name is being typed */
  const [at, setAt] = useState(0);
  const names = typed === null ? [] : people.filter((n) => n !== typed && n.toLowerCase().split(" ").some((w) => w.startsWith(typed.toLowerCase()))).slice(0, 5);

  function change(value: string, caret: number) {
    setText(value);
    setTyped(/(?:^|[^\p{L}\p{N}])@([\p{L}\p{N}]*)$/u.exec(value.slice(0, caret))?.[1] ?? null);
    setAt(0);
  }
  function pick(name: string) {
    const el = field.current!, end = el.selectionStart, before = `${text.slice(0, end - typed!.length)}${name} `;
    flushSync(() => { setText(before + text.slice(end)); setTyped(null); });
    el.setSelectionRange(before.length, before.length);
  }
  function submit() {
    if (!text.trim()) return;
    setText("");
    setTyped(null);
    field.current?.focus();
    onSubmit(text.trim());
  }
  function onKeyDown(e: KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (names.length && step) setAt((at + step + names.length) % names.length);
    else if (names.length && (e.key === "Enter" || e.key === "Tab") && !e.shiftKey && !e.metaKey && !e.ctrlKey) pick(names[at]);
    else if (e.key === "Escape" && names.length) setTyped(null);
    else if (e.key === "Escape" && onCancel) onCancel();
    else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
    else return;
    e.preventDefault();
    e.stopPropagation();
  }
  return (
    <div className="uv-cthr-box">
      <textarea
        ref={field} rows={Math.min(8, text.split("\n").length)} dir={text ? "auto" : undefined} aria-label={label} placeholder={placeholder} value={text}
        aria-autocomplete="list" aria-controls={names.length ? `${id}-at` : undefined} aria-activedescendant={names.length ? `${id}-${at}` : undefined}
        onFocus={(e) => !e.target.selectionEnd && e.target.setSelectionRange(text.length, text.length)} onChange={(e) => change(e.target.value, e.target.selectionStart)} onBlur={() => setTyped(null)} onKeyDown={onKeyDown}
      />
      {names.length ? (
        <div className="uv-cthr-at" id={`${id}-at`} role="listbox" aria-label="People to mention">
          {names.map((n, i) => <div key={n} id={`${id}-${i}`} role="option" aria-selected={i === at} onPointerDown={(e) => e.preventDefault()} onPointerMove={() => i !== at && setAt(i)} onClick={() => pick(n)}>{n}</div>)}
        </div>
      ) : null}
      <div>
        <span>@ to mention, **bold**, `code`</span>
        {onCancel ? <button type="button" onClick={onCancel}>Cancel</button> : null}
        <button type="button" className="uv-cthr-send" disabled={!text.trim()} aria-keyshortcuts="Control+Enter Meta+Enter" onClick={submit}>{action}</button>
      </div>
    </div>
  );
}

/* invented people and comments */
const now = new Date("2027-03-09T12:00:00Z");
const minutes = (n: number) => new Date(+now - n * 60000);
const sample: Comment[] = [
  { id: "1", by: "Hana", at: minutes(180), likes: 31, text: "Swapped the honey for date syrup and it came out **better**. Darker crust, and it kept for four days.", replies: [
    { id: "2", by: "Teo", at: minutes(150), likes: 12, note: "wrote the recipe", text: "Love that. Drop the oven to `190°C` if you do, the sugar catches faster.", replies: [{ id: "3", by: "Hana", at: minutes(95), likes: 4, text: "@Teo that explains the corners." }] },
  ] },
  { id: "4", by: "Marguerite", at: minutes(42), likes: 18, text: "Does this work in a loaf tin? I don't own anything round.", replies: [{ id: "5", by: "Sami", at: minutes(30), likes: 9, text: "Yes. Give it ten more minutes and cover the top halfway through." }] },
  { id: "6", by: "Sami", at: minutes(6), likes: 2, text: "First thing I've baked that my dad asked for twice." },
];

export default function CommentThreadExample() {
  const [comments, setComments] = useState(sample);
  const next = useRef(6);
  const change = (list: Comment[], id: string, to: (c: Comment) => Partial<Comment>): Comment[] => list.map((c) => ({ ...c, ...(c.id === id ? to(c) : { replies: change(c.replies ?? [], id, to) }) }));
  /* stands in for your server; a comment with the word "offline" fails, to show what happens */
  async function server(id: string, to: (c: Comment) => Partial<Comment>, text = "") {
    await new Promise((r) => setTimeout(r, 500));
    if (text.includes("offline")) throw new Error("You are offline. Nothing was lost.");
    setComments((list) => change(list, id, to));
  }
  return (
    <div style={{ padding: "22px 16px 28px", borderRadius: 16, background: "#eaf3f6", fontFamily: '"Iowan Old Style", Palatino, Georgia, serif' }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <CommentThread
          comments={comments} people={["Hana", "Teo", "Marguerite", "Sami"]} now={now}
          onSend={async (text, parentId) => {
            const comment: Comment = { id: String(++next.current), by: "You", mine: true, at: now, likes: 0, text };
            await server(parentId ?? "", (c) => ({ replies: [...(c.replies ?? []), comment] }), text);
            if (!parentId) setComments((list) => [comment, ...list]);
          }}
          onLike={(id, liked) => server(id, (c) => ({ liked, likes: c.likes + (liked ? 1 : -1) }))}
          onEdit={(id, text) => server(id, () => ({ text, edited: true }), text)}
          onDelete={(id) => server(id, () => ({ deleted: true }))}
          onRestore={(id) => server(id, () => ({ deleted: false }))}
        />
      </div>
    </div>
  );
}
