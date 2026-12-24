"use client";

import { useKept } from "../_site/kept";
import { seeds } from "./data";

const MOST = 20;

/** What's in the basket, the same on every page: how many of each packet, by its id. */
export function useBasket() {
  const [packets, setPackets] = useKept<Record<string, number>>("basket", {});
  const lines = Object.entries(packets).flatMap(([id, many]) => {
    const seed = seeds.find((s) => s.id === id);
    return seed ? [{ seed, many }] : [];
  });
  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.many, 0),
    sum: lines.reduce((sum, l) => sum + l.many * l.seed.price, 0),
    /** Adds packets, or takes them out when `many` is below zero. */
    add: (id: string, many = 1) =>
      setPackets(({ [id]: had = 0, ...others }) => {
        const now = Math.min(MOST, had + many);
        return now > 0 ? (id in packets ? { ...packets, [id]: now } : { ...others, [id]: now }) : others;
      }),
    empty: () => setPackets({}),
  };
}
