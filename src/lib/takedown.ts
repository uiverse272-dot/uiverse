import { randomBytes } from "node:crypto";
import { ITEMS } from "./data";
import { isDomain, isEmail, normalizeDomain, onDomain } from "./domain";
import { sendToInbox } from "./inbox";
import { rateLimiter } from "./rateLimit";

/**
 * Delivery for takedown requests (docs/08 §4). A request isn't stored — it goes to the operator's
 * inbox (lib/inbox.ts: a chat webhook, an email, or both) — and the operator honours it with
 * `npm run capture -- --opt-out <domain> --ref <ref>`. In development with neither configured it
 * lands in .takedowns/requests.jsonl.
 */

export type TakedownRequest = {
  ref: string;
  domain: string;
  name: string;
  email: string;
  role: "owner" | "agent";
  details: string;
  held: string[];
  receivedAt: string;
};

/* not proof — anyone can type any address — but a request from an address at the domain is the quick case */
const emailMatches = (r: TakedownRequest) => onDomain(r.email.split("@")[1]?.toLowerCase() ?? "", r.domain);

function summary(r: TakedownRequest) {
  return [
    `Takedown request ${r.ref}`,
    `Domain: ${r.domain} — ${r.held.length ? `${r.held.length} capture(s) held: ${r.held.join(", ")}` : "nothing held yet; blocks future captures"}`,
    `From: ${r.name} <${r.email}> · ${r.role === "owner" ? "owner / operator" : "authorized agent"} · email at the domain: ${emailMatches(r) ? "yes" : "no"}`,
    r.details ? `Details: ${r.details}` : "",
    `Honour it: npm run capture -- --opt-out ${r.domain} --ref ${r.ref}`,
    `Received ${r.receivedAt}. Reply within 5 working days.`,
  ]
    .filter(Boolean)
    .join("\n");
}

/*
 * The request as the web form (components/legal/actions.ts) and the mobile API (/api/v1/takedowns)
 * both send it, checked by the same rules under the same rate limit.
 */

export type TakedownField = "domain" | "name" | "email" | "confirm";
/* a field's name, or a problem with the whole request — the form words it in its own language */
export type TakedownError = TakedownField | "rate" | "failed";
export type TakedownValues = { domain: string; name: string; email: string; role: "owner" | "agent"; details: string; confirm: boolean };
export type TakedownResult =
  | { ok: true; ref: string; domain: string; email: string; held: number }
  | { ok: false; error: TakedownError; minutes?: number };

/* a person sends one or two of these; a script sends hundreds */
const limit = rateLimiter(5, 60 * 60_000);

const str = (v: unknown, max: number) => (typeof v === "string" ? v : "").trim().slice(0, max);
const newRef = () =>
  `TD-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

/** Trimmed and capped values from whatever the client sent; `confirm` must already be a boolean. */
export const takedownValues = (raw: Record<string, unknown>): TakedownValues => ({
  domain: str(raw.domain, 300),
  name: str(raw.name, 120),
  email: str(raw.email, 200),
  role: raw.role === "agent" ? "agent" : "owner",
  details: str(raw.details, 2000),
  confirm: raw.confirm === true,
});

/** `website` is the honeypot: only bots fill it, and they're told it worked. */
export async function requestTakedown(values: TakedownValues, website: unknown, ip: string): Promise<TakedownResult> {
  const domain = normalizeDomain(values.domain);
  if (!isDomain(domain)) return { ok: false, error: "domain" };
  if (!values.name) return { ok: false, error: "name" };
  if (!isEmail(values.email)) return { ok: false, error: "email" };
  if (!values.confirm) return { ok: false, error: "confirm" };

  const held = ITEMS.filter((i) => i.kind === "screen" && i.capture && onDomain(i.source.domain, domain));
  const ref = newRef();
  const sent: TakedownResult = { ok: true, ref, domain, email: values.email, held: held.length };
  if (str(website, 200)) return sent;

  const wait = limit(ip);
  if (wait !== null) return { ok: false, error: "rate", minutes: Math.ceil(wait / 60) };

  const ok = await deliver({
    ref,
    domain,
    name: values.name,
    email: values.email,
    role: values.role,
    details: values.details,
    held: held.map((i) => i.slug),
    receivedAt: new Date().toISOString(),
  });
  return ok ? sent : { ok: false, error: "failed" };
}

/** true when at least one channel took it */
export const deliver = (r: TakedownRequest) =>
  sendToInbox({
    kind: "takedown",
    ref: r.ref,
    subject: `Takedown ${r.ref}: ${r.domain}`,
    text: summary(r),
    replyTo: r.email,
    record: r,
    devFile: ".takedowns/requests.jsonl",
  });
