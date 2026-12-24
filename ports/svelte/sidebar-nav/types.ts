import type { Rich } from "./rich";

export type SidebarLink = { label: string; href: string; icon: Rich; count?: number };

export type SidebarGroup = { label: string; icon: Rich; items: SidebarLink[] };

export type Option = { label: string; note?: string; icon: Rich; on: boolean; href?: string; pick: (e: MouseEvent) => void };
