import { isAPIError } from "better-auth/api";
import { fail, json, rateLimited, readJson } from "@/lib/api";
import { authSecret, getAuth } from "@/lib/auth";
import { unbindToken } from "@/lib/mobileAuth";
import { clientIp, rateLimiter } from "@/lib/rateLimit";

const limit = rateLimiter(30, 60_000);

/*
 * POST /api/mobile/exchange {"token", "verifier"} — the link's token for a session token the app
 * sends as `Authorization: Bearer`. Single use; 401 when the token is unknown, used or expired, or
 * the verifier isn't the one it was bound to.
 */
export async function POST(request: Request) {
  const wait = limit(clientIp(request.headers));
  if (wait !== null) return rateLimited(wait);
  const body = await readJson(request);
  if (!body) return fail("invalid", 400);
  const auth = await getAuth();
  if (!auth) return fail("unavailable", 503);

  /* checked before the token is spent, so a forged verifier can't burn the real app's sign-in */
  const ott = unbindToken(authSecret(), body.token, body.verifier);
  if (!ott) return fail("token", 401);
  try {
    const { session, user } = await auth.api.verifyOneTimeToken({ body: { token: ott } });
    return json({ token: session.token, user: { id: user.id, email: user.email, name: user.name, image: user.image ?? null } });
  } catch (e) {
    if (isAPIError(e)) return fail("token", 401);
    console.error("[mobile] exchange failed", e);
    return fail("unavailable", 503);
  }
}
