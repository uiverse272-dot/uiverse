export type Role = {
  id: string;
  name: string;
  note?: string;
  members?: number;
  /** can be looked at, not changed; say why in `note` */ locked?: boolean;
};

/** `needs` lists what must be on too: { id: "delete", label: "Delete", needs: ["edit"] } */
export type Action = { id: string; label: string; needs?: string[] };

/** `id` is unique across all areas; `without` lists the actions that make no sense here */
export type Row = { id: string; name: string; note?: string; without?: string[] };

export type Area = { id: string; name: string; rows: Row[] };

/** role id to "row:action" keys */
export type Granted = Record<string, string[]>;

export type RoleChange = { role: string; added: string[]; removed: string[] };

export const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";

export const and = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
