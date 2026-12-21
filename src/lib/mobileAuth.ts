import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Mobile sign-in (the app's API contract, api-v1.md, "Mobile sign-in"). The app holds a random verifier and sends
 * c = base64url(sha256(verifier)). The token handed back through uiverse://auth is a Better Auth
 * one-time token plus an HMAC over it and c, so only the install holding the verifier can exchange
 * it — any app can claim the uiverse:// scheme and read the link.
 */

/* sha256 is 32 bytes: 43 base64url characters without padding */
export const isChallenge = (c: unknown): c is string => typeof c === "string" && /^[A-Za-z0-9_-]{43}$/.test(c);

export const challengeOf = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");

const mac = (secret: string, ott: string, c: string) =>
  createHmac("sha256", secret).update(`uiverse-mobile\0${ott}\0${c}`).digest("base64url");

/** The token for the uiverse://auth link: the one-time token bound to c. */
export const bindToken = (secret: string, ott: string, c: string) => `${ott}.${mac(secret, ott, c)}`;

/** The one-time token inside, when the verifier is the one it was bound to; otherwise null. */
export function unbindToken(secret: string, token: unknown, verifier: unknown): string | null {
  if (typeof token !== "string" || typeof verifier !== "string" || !verifier || token.length > 200) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const ott = token.slice(0, dot);
  const got = Buffer.from(token.slice(dot + 1));
  const want = Buffer.from(mac(secret, ott, challengeOf(verifier)));
  return got.length === want.length && timingSafeEqual(got, want) ? ott : null;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/**
 * The page the browser lands on: a button back into the app, since browsers block automatic
 * redirects to custom schemes and a link opened on a desktop needs somewhere to end. It still
 * tries the redirect once.
 */
export function returnPage(link: string, ok: boolean, status = 200) {
  const href = escape(link);
  const [title, body] = ok
    ? ["You're signed in", "Go back to the Uiverse app to finish."]
    : ["Sign-in didn't finish", "Go back to the Uiverse app and try again."];
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title} · Uiverse</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#111}
@media(prefers-color-scheme:dark){body{background:#0b0b0b;color:#eee}a{background:#eee!important;color:#111!important}}
main{max-width:22rem;padding:2rem;text-align:center}h1{font-size:1.25rem;margin:0 0 .5rem}p{margin:0 0 1.5rem;opacity:.75}
a{display:block;padding:.85rem 1rem;background:#111;color:#fff;text-decoration:none;font-weight:600}</style></head>
<body><main><h1>${title}</h1><p>${body}</p><a href="${href}">Open Uiverse</a></main>
<script>location.href=${JSON.stringify(link).replace(/</g, "\\u003c")}</script></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

export const appLink = (params: Record<string, string>) => `uiverse://auth?${new URLSearchParams(params)}`;
