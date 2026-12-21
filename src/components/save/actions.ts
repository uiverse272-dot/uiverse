"use server";

import { currentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { SavesError, type GuestState, type SavesState } from "@/lib/saves/db";
import { applySaveOp, saveOpLimit, syncGuest, type SaveOp } from "@/lib/saves/ops";

/**
 * The browser store's server side for signed-in users (store.ts). Each call checks the session
 * itself — a server action is a public endpoint, whatever the UI shows. The mobile app reaches the
 * same functions through /api/v1/saves.
 */

export type { SaveOp };

export type OpResult = { ok: true } | { ok: false; error: SavesError["code"] | "signed-out" | "rate" | "failed" };

async function context() {
  const [user, db] = await Promise.all([currentUser(), getDb()]);
  return user && db ? { userId: user.id, db } : null;
}

/** The account's saves, after merging in what this browser saved as a guest (if anything). Null when signed out. */
export async function syncSaves(guest: GuestState | null): Promise<SavesState | null> {
  const ctx = await context();
  if (!ctx) return null;
  return syncGuest(ctx.db, ctx.userId, guest);
}

export async function saveOp(op: SaveOp): Promise<OpResult> {
  const ctx = await context();
  if (!ctx) return { ok: false, error: "signed-out" };
  if (saveOpLimit(ctx.userId) !== null) return { ok: false, error: "rate" };
  try {
    await applySaveOp(ctx.db, ctx.userId, op);
    return { ok: true };
  } catch (e) {
    if (e instanceof SavesError) return { ok: false, error: e.code };
    console.error("[saves]", e);
    return { ok: false, error: "failed" };
  }
}
