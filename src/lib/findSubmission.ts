import { randomBytes } from "node:crypto";
import { isEmail } from "./domain";
import { isFindTag, submissionText, type FindTag, type Submission } from "./finds";
import { sendToInbox } from "./inbox";
import { rateLimiter } from "./rateLimit";

/**
 * A Finds submission, checked and sent — the same for the web form (components/finds/actions.ts)
 * and the mobile API (/api/v1/finds), so both share one set of rules and one rate limit.
 */

export type FindField = "title" | "creator" | "email" | "url" | "imageUrl" | "creatorUrl" | "confirm";
/* a field's name, or a problem with the whole submission — the form words it in its own language */
export type FindError = FindField | "rate" | "failed";
export type FindValues = { title: string; creator: string; email: string; url: string; imageUrl: string; creatorUrl: string; tags: FindTag[]; note: string; confirm: boolean };
export type FindResult = { ok: true; ref: string; email: string } | { ok: false; error: FindError; minutes?: number };

/* a designer sends a few of these; a script sends hundreds */
const limit = rateLimiter(5, 60 * 60_000);

const str = (v: unknown, max: number) => (typeof v === "string" ? v : "").trim().slice(0, max);
/* a public web address — the work, its image, the creator's page */
const isWebUrl = (s: string) => {
  try {
    const u = new URL(s);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
};
const newRef = () => `FD-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

/** Trimmed and capped values from whatever the client sent; `confirm` must already be a boolean. */
export const findValues = (raw: Record<string, unknown>): FindValues => ({
  title: str(raw.title, 120),
  creator: str(raw.creator, 120),
  email: str(raw.email, 200),
  url: str(raw.url, 500),
  imageUrl: str(raw.imageUrl, 500),
  creatorUrl: str(raw.creatorUrl, 500),
  tags: (Array.isArray(raw.tags) ? raw.tags : []).map(String).filter(isFindTag).slice(0, 4),
  note: str(raw.note, 1000),
  confirm: raw.confirm === true,
});

/** `website` is the honeypot: only bots fill it, and they're told it worked. */
export async function sendFind(values: FindValues, website: unknown, ip: string): Promise<FindResult> {
  if (!values.title) return { ok: false, error: "title" };
  if (!values.creator) return { ok: false, error: "creator" };
  if (!isEmail(values.email)) return { ok: false, error: "email" };
  if (!isWebUrl(values.url)) return { ok: false, error: "url" };
  if (!isWebUrl(values.imageUrl)) return { ok: false, error: "imageUrl" };
  if (values.creatorUrl && !isWebUrl(values.creatorUrl)) return { ok: false, error: "creatorUrl" };
  if (!values.confirm) return { ok: false, error: "confirm" };

  const ref = newRef();
  const sent: FindResult = { ok: true, ref, email: values.email };
  if (str(website, 200)) return sent;

  const wait = limit(ip);
  if (wait !== null) return { ok: false, error: "rate", minutes: Math.ceil(wait / 60) };

  const { title, creator, email, url, imageUrl, tags, note } = values;
  const s: Submission = { title, creator, email, url, imageUrl, tags, note, creatorUrl: values.creatorUrl || values.url, ref, receivedAt: new Date().toISOString() };
  const ok = await sendToInbox({
    kind: "finds",
    ref,
    subject: `Finds ${ref}: ${s.title} by ${s.creator}`,
    text: submissionText(s),
    replyTo: s.email,
    record: s,
    devFile: ".finds/submissions.jsonl",
  });
  return ok ? sent : { ok: false, error: "failed" };
}
