import type { Rich } from "./rich";

export type Notice = {
  id: string;
  /** the heading it sits under, such as "Today"; notices of one group come one after another */
  group: string;
  /** bold the parts that matter: <><b>Amara</b> mentioned you</> */
  title: Rich;
  /** "Launch · 12 min ago" */
  meta: string;
  unread?: boolean;
  /** listed under Mentions */
  mention?: boolean;
  snoozed?: boolean;
  /** a person's name, drawn as initials with the icon as a small badge */
  from?: string;
  icon?: Rich;
  tone?: "good" | "bad";
  text?: string;
  /** bold parts take the accent colour */
  quote?: Rich;
  card?: { title: string; note?: string; value?: string; picture?: Rich; onOpen?: () => void };
  log?: { time: string; text: string; bad?: boolean }[];
  /** shows a reply field; `replies` are the ones already sent */
  canReply?: boolean;
  replies?: string[];
  /** `result` is shown at once; without it a progress line runs until the promise settles */
  actions?: { label: string; icon?: Rich; primary?: boolean; result?: string; onSelect: () => Promise<unknown> }[];
  /** replaces the actions once one was taken */
  result?: { text: string; good?: boolean; onUndo?: () => Promise<unknown> };
};

export type Change = { ids: string[]; set: Partial<Notice> };

/* shows `set` until `work` settles, then gives an error message or "" */
export type Save = (ids: string[], set: Partial<Notice>, work: () => Promise<unknown>) => Promise<string>;
