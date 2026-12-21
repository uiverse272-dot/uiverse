import { headers } from "next/headers";
import { authSecret, getAuth } from "@/lib/auth";
import { appLink, bindToken, isChallenge, returnPage } from "@/lib/mobileAuth";

/*
 * Every way in (magic link, Google, Apple) makes a new session moments before landing here. One
 * that's older was already in this browser, and handing it to whichever app opened this URL would
 * sign that app in with no one choosing to.
 */
const FRESH_MS = 5 * 60_000;

/*
 * GET /api/mobile/done?c=<c> — where the browser lands after signing in. Hands the new session to
 * the app as a one-time token bound to c, through a page with an "Open Uiverse" button.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const c = params.get("c");
  if (!isChallenge(c)) return returnPage(appLink({ error: "invalid" }), false, 400);
  const error = params.get("error");
  if (error) return returnPage(appLink({ error: /^[\w-]{1,64}$/.test(error) ? error : "failed" }), false);

  const auth = await getAuth();
  if (!auth) return returnPage(appLink({ error: "unavailable" }), false, 503);
  try {
    const h = await headers();
    const s = await auth.api.getSession({ headers: h });
    if (!s) return returnPage(appLink({ error: "signed-out" }), false, 401);
    if (Date.now() - new Date(s.session.createdAt).getTime() > FRESH_MS) return returnPage(appLink({ error: "stale" }), false, 401);
    const { token } = await auth.api.generateOneTimeToken({ headers: h });
    return returnPage(appLink({ token: bindToken(authSecret(), token, c) }), true);
  } catch (e) {
    console.error("[mobile] done failed", e);
    return returnPage(appLink({ error: "failed" }), false, 502);
  }
}
