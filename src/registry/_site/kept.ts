"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const kept = new Map<string, unknown>(), ears = new Set<() => void>();
const listen = (ear: () => void) => { ears.add(ear); return () => { ears.delete(ear); }; };

/**
 * useState that keeps its value while you move between pages, and shares it with whoever asks for the same key: what's
 * in the basket, which days are booked. It lasts until the tab reloads.
 */
export function useKept<T>(key: string, first: T) {
  const [start] = useState(first);
  const value = useSyncExternalStore(listen, () => (kept.has(key) ? (kept.get(key) as T) : start), () => start);
  const set = useCallback((next: T | ((now: T) => T)) => {
    const now = kept.has(key) ? (kept.get(key) as T) : start;
    kept.set(key, typeof next === "function" ? (next as (now: T) => T)(now) : next);
    ears.forEach((ear) => ear());
  }, [key, start]);
  return [value, set] as const;
}
