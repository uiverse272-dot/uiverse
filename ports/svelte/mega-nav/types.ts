import type { Rich } from "./rich";

export type MegaLink = { label: string; href: string; note?: string; icon?: Rich };

export type MegaMenu = {
  label: string;
  columns: { title?: string; links: MegaLink[] }[];
  /** panel width in px; 300 a column if you leave it out */
  width?: number;
  /** smaller rows, for longer lists */
  compact?: boolean;
  /** something of your own beside the columns, on wide screens only */
  aside?: Rich;
};

export type MegaItem = MegaMenu | { label: string; href: string };
