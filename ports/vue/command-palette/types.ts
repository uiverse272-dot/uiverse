import type { Rich } from "./rich";

export type Command = { label: string; note?: string; icon?: Rich; keys?: string[]; onSelect: () => void };

export type CommandGroup = { name: string; items: Command[] };
