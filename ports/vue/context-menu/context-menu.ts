export type MenuItem =
  | "-"
  | {
      label: string;
      onSelect?: () => void;
      keys?: string;
      /** shows a tick, for an option that is on */ checked?: boolean;
      disabled?: boolean;
      danger?: boolean;
      items?: MenuItem[];
    };

/** Where a menu opens: its corner, and for a submenu the left edge to open from when the right has no room. */
export type Spot = { x: number; y: number; left?: number };
