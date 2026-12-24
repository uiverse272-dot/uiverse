import type { Rich } from "./rich";

export type NavLink = { label: string; href: string; note?: string; icon?: Rich };

export type NavItem =
  | { label: string; href: string }
  /** a button that opens a panel of links */
  | { label: string; links: NavLink[] }
  /** a button that opens a panel of your own */
  | { label: string; panel: Rich };
