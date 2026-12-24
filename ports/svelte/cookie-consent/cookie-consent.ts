/** The optional categories by id. A missing one counts as off. */
export type CookieChoices = Record<string, boolean>;

export type CookieCategory = {
  id: string;
  name: string;
  description: string;
  /** always on, with no switch: only for what the site cannot work without */
  required?: boolean;
  cookies?: { name: string; purpose: string; keptFor: string }[];
};

export const TEXT = {
  title: "A word about cookies",
  intro: "We use a few to keep the site working. The others are up to you, and the site works the same either way.",
  reject: "Reject all",
  accept: "Accept all",
  choose: "Choose",
  save: "Save choices",
  dialogTitle: "Choose your cookies",
  dialogIntro: "Everything optional starts off. Nothing changes until you save.",
  always: "Always on",
  on: "On",
  off: "Off",
  close: "Close without saving",
  privacy: "Privacy",
  cookies: (n: number) => (n === 1 ? "See the cookie" : `See the ${n} cookies`),
  keptFor: (time: string) => `Kept for ${time}`,
  /** `on` holds the names of the categories that are on, out of `total` */
  summary: (on: string[], total: number) =>
    !on.length
      ? "Only the necessary cookies are on."
      : on.length === total
        ? "All cookies are on."
        : `${on.join(", ").replace(/, ([^,]*)$/, " and $1")} ${on.length > 1 ? "are" : "is"} on. The rest are off.`,
  saved: "Saved.",
};
