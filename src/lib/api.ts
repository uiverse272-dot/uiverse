import { headers } from "next/headers";
import { getAuth } from "./auth";
import { getDb, type Db } from "./db";

/**
 * Helpers for the mobile app's JSON API (/api/v1, /api/mobile). Errors are `{"error": "<code>"}`;
 * 401 means signed out, 503 means accounts or the database are off — never mixed, because the app
 * drops its session on one and keeps it on the other.
 */

export const json = (body: unknown, status = 200, extra?: Record<string, string>) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });

export const fail = (error: string, status: number, extra?: Record<string, unknown>) => json({ error, ...extra }, status);

export const rateLimited = (seconds: number, extra?: Record<string, unknown>) =>
  json({ error: "rate", ...extra }, 429, { "Retry-After": String(seconds) });

/** The body as an object, or null when it isn't JSON or isn't an object. */
export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

/** The signed-in user and the database, or the response to send instead (401 or 503). */
export async function signedIn(): Promise<{ userId: string; db: Db } | Response> {
  const [auth, db] = await Promise.all([getAuth(), getDb().catch(() => null)]);
  if (!auth || !db) return fail("unavailable", 503);
  try {
    const s = await auth.api.getSession({ headers: await headers() });
    return s ? { userId: s.user.id, db } : fail("signed-out", 401);
  } catch (e) {
    console.error("[api] session lookup failed", e);
    return fail("unavailable", 503);
  }
}
