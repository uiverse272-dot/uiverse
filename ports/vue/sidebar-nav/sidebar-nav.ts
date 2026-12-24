export type Workspace = { id: string; name: string; color: string };

export type Status = "active" | "away" | "dnd";

export const STATUSES: { value: Status; label: string; note?: string }[] = [
  { value: "active", label: "Active" },
  { value: "away", label: "Away" },
  { value: "dnd", label: "Do not disturb", note: "Mutes notifications" },
];

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
