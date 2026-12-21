import { beforeAll, describe, expect, it } from "vitest";
import { ITEMS } from "@/lib/data";
import { openLocal, type Db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { loadSaves, SavesError } from "./db";
import { applySaveOp, syncGuest, type SaveOp } from "./ops";

let db: Db;
const [A, B] = ITEMS.map((i) => i.slug);
let n = 0;
async function newUser() {
  const id = `ops${++n}`;
  await db.insert(user).values({ id, name: id, email: `${id}@example.com` });
  return id;
}

beforeAll(async () => {
  db = await openLocal();
});

describe("save ops", () => {
  it("keeps the time a save or pin was made on the device", async () => {
    const u = await newUser();
    await applySaveOp(db, u, { type: "set", slug: A, saved: true, at: 1_759_000_000_000 });
    await applySaveOp(db, u, { type: "create", id: "refs", name: "Refs" });
    await applySaveOp(db, u, { type: "pin", slug: B, collectionId: "refs", pinned: true, at: 1_759_000_000_500 });
    const s = await loadSaves(db, u);
    expect(s.saves.find((x) => x.slug === A)?.at).toBe(1_759_000_000_000);
    expect(s.pins).toEqual([{ slug: B, collectionId: "refs", at: 1_759_000_000_500 }]);
  });

  it("never dates a save in the future, and ignores a nonsense time", async () => {
    const u = await newUser();
    const before = Date.now();
    await applySaveOp(db, u, { type: "set", slug: A, saved: true, at: Date.now() + 86_400_000 });
    await applySaveOp(db, u, { type: "set", slug: B, saved: true, at: "soon" as unknown as number });
    for (const s of (await loadSaves(db, u)).saves) {
      expect(s.at).toBeGreaterThanOrEqual(before);
      expect(s.at).toBeLessThanOrEqual(Date.now());
    }
  });

  it("is idempotent, and refuses what it can't do with a SavesError", async () => {
    const u = await newUser();
    const op: SaveOp = { type: "set", slug: A, saved: true, at: 5 };
    await applySaveOp(db, u, op);
    await applySaveOp(db, u, op);
    expect((await loadSaves(db, u)).saves).toHaveLength(1);
    await expect(applySaveOp(db, u, { type: "set", slug: "no-such-design", saved: true })).rejects.toThrow(SavesError);
    await expect(applySaveOp(db, u, { type: "pin", slug: A, collectionId: "nope", pinned: true })).rejects.toThrow("unknown-collection");
    await expect(applySaveOp(db, u, { type: "explode" } as unknown as SaveOp)).rejects.toThrow("invalid");
  });

  it("syncs a guest's saves the same way twice", async () => {
    const u = await newUser();
    const guest = { saves: [{ slug: A, at: 10 }], collections: [{ id: "refs", name: "Refs" }], pins: [{ slug: A, collectionId: "refs", at: 11 }] };
    const once = await syncGuest(db, u, guest);
    expect(await syncGuest(db, u, guest)).toEqual(once);
    expect(once.pins).toEqual([{ slug: A, collectionId: "refs", at: 11 }]);
    expect(await syncGuest(db, u, null)).toEqual(once);
  });
});
