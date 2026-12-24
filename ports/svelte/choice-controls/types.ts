import type { Snippet } from "svelte";

export type Toggle = { checked: boolean; onChange: (checked: boolean) => void; children?: Snippet; name?: string; disabled?: boolean };
