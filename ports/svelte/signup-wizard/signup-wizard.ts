export type Work = {
  id: string;
  name: string;
  /** the d of a 24px outline icon */ icon?: string;
  /** the plan marked as a good fit */ plan: string;
  /** the sample invoice: who it is for and [what, how many, price of one] */ client: string;
  place: string;
  items: [string, number, number][];
};

/** prices are a month; `yearly` is the monthly price when paid by the year */
export type Plan = { id: string; name: string; about: string; monthly: number; yearly: number; /** people who can be invited */ seats: number };

export type Signup = {
  email: string;
  password: string;
  name: string;
  address: string;
  colour: string;
  work: string;
  plan: string;
  yearly: boolean;
  invites: string[];
};

export const accents: [name: string, colour: string][] = [
  ["Vermilion", "#c4452b"],
  ["Ink blue", "#2b54c0"],
  ["Moss", "#4a7639"],
  ["Plum", "#7b3f74"],
  ["Ochre", "#93601a"],
  ["Graphite", "#3d4248"],
];

export const intros: [step: string, title: string, note: string][] = [
  ["Account", "Start sending invoices in five minutes", "Free for 14 days. No card until you decide to stay."],
  ["Workspace", "Name your workspace", "It's what clients see at the top of every invoice."],
  ["Plan", "Pick a plan for after your trial", "You can change it any time."],
  ["Team", "Bring in the people you work with", "A business partner, your accountant. You can also do this later."],
];

export const rules: [label: string, missing: string, test: RegExp][] = [
  ["10 or more characters", "more characters", /.{10}/],
  ["Upper and lower case", "a capital and a small letter", /[a-z].*[A-Z]|[A-Z].*[a-z]/],
  ["A number", "a number", /\d/],
  ["A symbol, like ! or #", "a symbol", /[^\p{L}\p{N}\s]/u],
];

export const verdicts = [
  ["Choose a password", "#dcd6c8"],
  ["Too weak", "#b0341d"],
  ["Weak", "#c0701b"],
  ["Good", "#6f8f2e"],
  ["Strong", "#2c6e43"],
];

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);

export const toAddress = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-/, "")
    .slice(0, 30);

export const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));

export const initials = (email: string) => email.slice(0, 2).toUpperCase();

export type Check = { address: string; free?: boolean; suggestions?: string[]; error?: string };
