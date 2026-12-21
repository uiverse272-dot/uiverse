import { fail, json, rateLimited, readJson, signedIn } from "@/lib/api";
import type { GuestState } from "@/lib/saves/db";
import { saveOpLimit, syncGuest } from "@/lib/saves/ops";

/* POST /api/v1/saves/sync {"guest": GuestState} — merge what the app kept signed out; safe to repeat */
export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return fail("invalid", 400);
  const ctx = await signedIn();
  if (ctx instanceof Response) return ctx;
  const wait = saveOpLimit(ctx.userId);
  if (wait !== null) return rateLimited(wait);
  const guest = body.guest && typeof body.guest === "object" ? (body.guest as GuestState) : null;
  return json(await syncGuest(ctx.db, ctx.userId, guest));
}
