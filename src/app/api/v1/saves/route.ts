import { json, signedIn } from "@/lib/api";
import { loadSaves } from "@/lib/saves/db";

/* GET /api/v1/saves — the account's saves, boards and pins */
export async function GET() {
  const ctx = await signedIn();
  if (ctx instanceof Response) return ctx;
  return json(await loadSaves(ctx.db, ctx.userId));
}
