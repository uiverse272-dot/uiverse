import { fail, json, rateLimited, readJson, signedIn } from "@/lib/api";
import { SavesError } from "@/lib/saves/db";
import { applySaveOp, saveOpLimit, type SaveOp } from "@/lib/saves/ops";

/* POST /api/v1/saves/op — one SaveOp; 422 with a SavesError code when the account refuses it */
export async function POST(request: Request) {
  const op = await readJson(request);
  if (!op || typeof op.type !== "string") return fail("invalid", 400);
  const ctx = await signedIn();
  if (ctx instanceof Response) return ctx;
  const wait = saveOpLimit(ctx.userId);
  if (wait !== null) return rateLimited(wait);
  try {
    await applySaveOp(ctx.db, ctx.userId, op as SaveOp);
    return json({ ok: true });
  } catch (e) {
    if (e instanceof SavesError) return fail(e.code, 422);
    console.error("[saves]", e);
    return fail("failed", 500);
  }
}
