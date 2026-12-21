import type { Db } from "@/lib/db";
import { rateLimiter } from "@/lib/rateLimit";
import {
  createCollection, deleteCollection, importSaves, loadSaves, SavesError, setNote, setPinned, setSaved, updateCollection,
  type GuestState, type SavesState,
} from "./db";

/**
 * One change to a person's saves, as the browser store (components/save/actions.ts) and the mobile
 * API (/api/v1/saves/op) send it. `at` is when it happened on the device, so a save made offline
 * keeps its real time.
 */
export type SaveOp = (
  | { type: "set"; slug: string; saved: boolean; collectionId?: string }
  | { type: "pin"; slug: string; collectionId: string; pinned: boolean }
  /* the older "move into a collection", still in outboxes written before boards — now a pin */
  | { type: "move"; slug: string; collectionId: string }
  | { type: "create"; id: string; name: string; description?: string }
  | { type: "update"; id: string; name: string; description: string }
  | { type: "delete"; id: string }
  | { type: "note"; slug: string; note: string }
) & { at?: number };

/* generous for a person clicking, tight for a script — shared by the server action and the API */
export const saveOpLimit = rateLimiter(120, 60_000);

/* a device's clock can be ahead; a save never comes from the future */
const when = (at: unknown) => (typeof at === "number" && Number.isFinite(at) && at > 0 ? Math.min(Math.round(at), Date.now()) : undefined);

/** Apply one op. Throws SavesError for one the account refuses, including an unknown type ("invalid"). */
export async function applySaveOp(db: Db, userId: string, op: SaveOp) {
  const at = when(op.at);
  if (op.type === "set") await setSaved(db, userId, String(op.slug), !!op.saved, op.collectionId ? String(op.collectionId) : undefined, at);
  else if (op.type === "pin") await setPinned(db, userId, String(op.slug), String(op.collectionId), !!op.pinned, at);
  else if (op.type === "move") await setPinned(db, userId, String(op.slug), String(op.collectionId), true, at);
  else if (op.type === "create") await createCollection(db, userId, String(op.id), String(op.name), String(op.description ?? ""));
  else if (op.type === "update") await updateCollection(db, userId, String(op.id), String(op.name), String(op.description ?? ""));
  else if (op.type === "delete") await deleteCollection(db, userId, String(op.id));
  else if (op.type === "note") await setNote(db, userId, String(op.slug), String(op.note ?? ""));
  else throw new SavesError("invalid");
}

/** The account's saves after merging in a guest's, when there are any. Safe to repeat. */
export function syncGuest(db: Db, userId: string, guest: GuestState | null | undefined): Promise<SavesState> {
  const valid =
    guest && Array.isArray(guest.saves) && Array.isArray(guest.collections) && (guest.saves.length || guest.collections.length);
  return valid ? importSaves(db, userId, guest) : loadSaves(db, userId);
}
