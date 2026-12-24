export type SelectOption = {
  value: string;
  label: string;
  /** a second line, also searched */ note?: string;
  /** short text at the far end */ aside?: string;
  group?: string;
  disabled?: boolean;
};

/** The words the family shows by itself; translate them with `text`. */
export const words = {
  required: "Required",
  optional: "Optional",
  search: "Search",
  all: "Select all",
  clear: "Clear",
  done: "Done",
  selected: "selected",
  remove: "Remove",
  none: "Nothing matches",
  loading: "Loading",
  retry: "Try again",
  create: "Create",
};

export type Shared = {
  label: string;
  /** with `load`, only needed to name values that are picked before anything is loaded */
  options?: SelectOption[];
  /** fetches one page of matches; a newer search aborts the older one */
  load?: (query: string, page: number, signal: AbortSignal) => Promise<{ items: SelectOption[]; more?: boolean }>;
  /** saves a new option and returns it; a rejection is shown in the list */
  onCreate?: (label: string) => SelectOption | Promise<SelectOption>;
  /** a search field in the list; always there with `load` and `onCreate` */
  search?: boolean;
  /** submits the picked values with the form */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  hint?: string;
  /** an error of your own, shown in place of the hint */
  error?: string;
  text?: Partial<typeof words>;
};

/* accents and case never stop a match; NFC keeps the letters at the same index as in the label */
export const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC").toLowerCase();

export const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));

export const show = (el: HTMLElement | null) => {
  if (el && !el.matches(":popover-open")) el.showPopover();
};

export const isLetter = (e: KeyboardEvent) => e.key.length === 1 && e.key !== " " && !e.metaKey && !e.ctrlKey && !e.altKey;

export const TICK = "m5 12.5 4.500 4.500L19 7.500";

/** Calls `close` when someone presses outside, or when the focus goes elsewhere. */
export function away(root: HTMLElement, close: () => void) {
  const go = (e: Event) => {
    if (!root.contains(e.target as Node)) close();
  };
  document.addEventListener("pointerdown", go);
  document.addEventListener("focusin", go);
  return () => {
    document.removeEventListener("pointerdown", go);
    document.removeEventListener("focusin", go);
  };
}

export type Row = { option?: SelectOption; all?: SelectOption[]; make?: string };

export type Ask = { query: string; page: number };

export const buttonsIn = (menu: Element) => [...menu.querySelectorAll<HTMLElement>(":scope > div > button:not([aria-disabled])")];
