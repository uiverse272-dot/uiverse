import type { Rich } from "./rich";

export type Entry = {
  label: string;
  onSelect?: () => void;
  icon?: Rich;
  keys?: string;
  /** a tick; the menu stays open when it changes */ checked?: boolean;
  /** with `checked`: one of several, and the menu closes */ radio?: boolean;
  disabled?: boolean;
  danger?: boolean;
  items?: MenuItem[];
};

export type MenuItem = "-" | Entry;
