export type Role = "view" | "comment" | "edit";

export type Person = {
  /** also their id */ email: string;
  name?: string;
  role: Role | "owner";
  you?: boolean;
  /** invited, has not joined yet */ pending?: boolean;
};

export type Teammate = { name: string; email: string };

/** `org` is everyone in your organization, `link` everyone who has the link */
export type Access = { scope: "none" | "org" | "link"; role: Role };

export const roles: Record<Role, string> = { view: "Can view", comment: "Can comment", edit: "Can edit" };

export const valid = /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i;

export const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";

export const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export const lower = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/* where a word of `name` starts with the query, accents aside */
export const hit = (name: string, q: string) => ` ${lower(name)}`.indexOf(` ${lower(q)}`);

export const mail = "M3.5 5.5h17v13h-17zM4 7l8 6 8-6",
  tick = "m5 12.5 4.5 4.5L19 7.5",
  cross = "M7 7l10 10M17 7 7 17";

export const icons = {
  none: "M5 10.5h14v10H5zM8.5 10.5v-3a3.5 3.5 0 0 1 7 0v3",
  org: "M4.5 20.5v-14l7-3v17M11.5 8.5h8v12M4 20.5h16M7.5 9.5v.01M7.5 13v.01M7.5 16.5v.01M15 12v.01M15 15.5v.01",
  link: "M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM3.5 12h17M12 3.5c5 5.5 5 11.5 0 17-5-5.5-5-11.5 0-17Z",
};

export const chain = "M10 14a4 4 0 0 0 5.66 0l3.17-3.17a4 4 0 0 0-5.66-5.66l-1.1 1.1M14 10a4 4 0 0 0-5.66 0l-3.17 3.17a4 4 0 0 0 5.66 5.66l1.1-1.1";

export const tones = [
  ["#efe4d0", "#6b4f22"],
  ["#dae4f1", "#24477a"],
  ["#dce8d6", "#2f5a2a"],
  ["#f2dcd8", "#8a2f25"],
  ["#e5def0", "#4d3a7a"],
  ["#dfe3e7", "#36424d"],
];
