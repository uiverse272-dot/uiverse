import { fail, json, rateLimited, readJson } from "@/lib/api";
import { findValues, sendFind } from "@/lib/findSubmission";
import { clientIp } from "@/lib/rateLimit";

/* POST /api/v1/finds — the Finds form as JSON: same checks, limit and honeypot as the web form */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("invalid", 400);
  const r = await sendFind(findValues(body), body.website, clientIp(request.headers));
  if (r.ok) return json({ ref: r.ref, email: r.email });
  if (r.error === "rate") return rateLimited((r.minutes ?? 1) * 60, { minutes: r.minutes });
  return fail(r.error, r.error === "failed" ? 502 : 422);
}
