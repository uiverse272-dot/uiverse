import { headers } from "next/headers";
import { fail, json, rateLimited, readJson } from "@/lib/api";
import { getAuth, providers } from "@/lib/auth";
import { isEmail } from "@/lib/domain";
import { isChallenge } from "@/lib/mobileAuth";
import { clientIp, rateLimiter } from "@/lib/rateLimit";

/* Better Auth's own limits cover its HTTP routes only, not auth.api calls like this one */
const perIp = rateLimiter(10, 10 * 60_000);
const perEmail = rateLimiter(3, 10 * 60_000);

/* POST /api/mobile/magic-link {"email", "c"} — emails a link that ends at /api/mobile/done with c */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body || !isChallenge(body.c)) return fail("invalid", 400);
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
  if (!isEmail(email)) return fail("email", 422);

  const auth = await getAuth();
  if (!auth || !providers().email) return fail("unavailable", 503);
  const wait = perIp(clientIp(request.headers)) ?? perEmail(email);
  if (wait !== null) return rateLimited(wait);

  const back = `/api/mobile/done?c=${body.c}`;
  try {
    await auth.api.signInMagicLink({
      body: { email, callbackURL: back, errorCallbackURL: back, newUserCallbackURL: back },
      headers: await headers(),
    });
    return json({ ok: true });
  } catch (e) {
    console.error("[mobile] magic link failed", e);
    return fail("failed", 502);
  }
}
