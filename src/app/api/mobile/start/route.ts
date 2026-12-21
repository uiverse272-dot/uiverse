import { headers } from "next/headers";
import { getAuth, providers } from "@/lib/auth";
import { appLink, isChallenge, returnPage } from "@/lib/mobileAuth";

/*
 * GET /api/mobile/start?provider=google|apple&c=<c> — opened in the system browser. Starts the
 * provider's sign-in with /api/mobile/done as the way back; Better Auth adds ?error= there on failure.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const c = params.get("c");
  const provider = params.get("provider");
  if (!isChallenge(c)) return returnPage(appLink({ error: "invalid" }), false, 400);
  if ((provider !== "google" && provider !== "apple") || !providers()[provider]) {
    return returnPage(appLink({ error: "provider" }), false, 400);
  }
  const auth = await getAuth();
  if (!auth) return returnPage(appLink({ error: "unavailable" }), false, 503);

  const back = `/api/mobile/done?c=${c}`;
  try {
    /* the state cookie it sets reaches the browser through nextCookies */
    const { url } = await auth.api.signInSocial({
      body: { provider, callbackURL: back, errorCallbackURL: back, newUserCallbackURL: back, disableRedirect: true },
      headers: await headers(),
    });
    if (!url) throw new Error("no authorization URL");
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[mobile] start failed", e);
    return returnPage(appLink({ error: "failed" }), false, 502);
  }
}
