import type { Snippet } from "svelte";

/** Plain text, or a snippet. For a snippet that takes a value, bind(icon, "star"). */
export type Rich = string | number | Snippet | Bound | Rich[] | null | undefined;

type Bound = { snippet: Snippet<[unknown]>; value: unknown };

export const bind = <T>(snippet: Snippet<[T]>, value: T): Bound => ({ snippet: snippet as Snippet<[unknown]>, value });
