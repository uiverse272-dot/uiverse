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

export type Props = {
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

export type Draft = { key: number; parent: string | null; text: string; error?: string };

export type Patch = { id: string; set: Partial<Comment> };

export type Thread = Omit<Required<Props>, "comments" | "onSend" | "placeholder"> & {
  newest: boolean;
  drafts: Draft[];
  send: (draft: Omit<Draft, "key"> & { key?: number }) => void;
  discard: (draft: Draft) => void;
  /** shows `set` until `work` settles, then gives an error message or "" */
  patch: (patch: Patch, work: Promise<unknown>) => Promise<string>;
};

export const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";

export const count = (list: Comment[]): number => list.reduce((n, c) => n + (c.deleted ? 0 : 1) + count(c.replies ?? []), 0);

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* your own like is left out, so liking a comment never moves it from under the pointer */
export const score = (c: Comment) => c.likes - (c.liked ? 1 : 0);

export const order = (list: Comment[], newest: boolean) => [...list].sort((a, b) => (newest ? +b.at - +a.at : score(b) - score(a)));

export function ago(at: Date, now: Date, locale: string) {
  const m = Math.max(0, Math.floor((+now - +at) / 60000));
  const f = new Intl.RelativeTimeFormat(locale, { style: "short", numeric: "auto" });
  return m < 1
    ? f.format(0, "second")
    : m < 60
      ? f.format(-m, "minute")
      : m < 1440
        ? f.format(-Math.floor(m / 60), "hour")
        : f.format(-Math.floor(m / 1440), "day");
}

/** A comment in pieces: code between backticks, b between two stars, span for a mention, and plain words. */
export function pieces(text: string, people: string[]): ["" | "code" | "b" | "span", string][] {
  /* longest name first, so "Hana Haddad" is not cut short at "Hana" */
  const names = [...people].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const mention = names.length ? `|(?<![\\p{L}\\p{N}])@(?:${names.join("|")})(?![\\p{L}\\p{N}])` : "";
  return text
    .split(new RegExp(`(\`[^\`]+\`|\\*\\*[^*]+\\*\\*${mention})`, "u"))
    .map((part, i) =>
      i % 2 === 0 ? ["", part] : part[0] === "`" ? ["code", part.slice(1, -1)] : part[0] === "*" ? ["b", part.slice(2, -2)] : ["span", part],
    );
}

export const inks = ["#b4532a", "#4d5fa8", "#7a4a86", "#2f7d59", "#0b6e85", "#8a5a12"];
