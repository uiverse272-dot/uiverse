import type { Rich } from "./rich";
import type { Options, Toast } from "./types";

export type Kind = "info" | "success" | "warning" | "error";

/* one list for the whole app, so toast() works outside components too */
export const MAX = 5,
  NONE: Toast[] = [];

export let list = NONE,
  nextId = 0;

export const readers = new Set<() => void>();

export const set = (next: Toast[]) => {
  list = next;
  readers.forEach((tell) => tell());
};

export const subscribe = (tell: () => void) => {
  readers.add(tell);
  return () => {
    readers.delete(tell);
  };
};

/** Shows a toast and returns a function that closes it. */
export function toast(title: Rich, options: Options = {}) {
  const id = ++nextId;
  set([{ ...options, id, title }, ...list].slice(0, MAX));
  return () => dismiss(id);
}

export function dismiss(id: number) {
  set(list.map((t) => (t.id === id ? { ...t, out: true } : t)));
  setTimeout(() => set(list.filter((t) => t.id !== id)), 300);
}

export const marks = { info: "i", success: "✓", warning: "!", error: "×" };
