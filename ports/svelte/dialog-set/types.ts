import type { Snippet } from "svelte";
import type { Rich } from "./rich";

export type DialogProps = { open: boolean; onClose: () => void; title: Rich; children?: Snippet; sticky?: boolean };
