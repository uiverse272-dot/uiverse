"use client";

import { useMemo, useSyncExternalStore } from "react";

const never = () => () => {};
const midnight = () => new Date().setHours(0, 0, 0, 0);

/**
 * Midnight this morning, or null while the page is still the server's: a page built last week has to show this week's
 * dates, and the server can't know the visitor's day.
 */
export function useToday() {
  const at = useSyncExternalStore(never, midnight, () => 0);
  return useMemo(() => (at ? new Date(at) : null), [at]);
}
