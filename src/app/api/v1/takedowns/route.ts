import { fail, json, rateLimited, readJson } from "@/lib/api";
import { clientIp } from "@/lib/rateLimit";
import { requestTakedown, takedownValues } from "@/lib/takedown";

/* POST /api/v1/takedowns — the takedown form as JSON: same checks, limit and honeypot as the web form */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("invalid", 400);
  const r = await requestTakedown(takedownValues(body), body.website, clientIp(request.headers));
  if (r.ok) return json({ ref: r.ref, domain: r.domain, email: r.email, held: r.held });
  if (r.error === "rate") return rateLimited((r.minutes ?? 1) * 60, { minutes: r.minutes });
  return fail(r.error, r.error === "failed" ? 502 : 422);
}
