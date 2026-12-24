export type Tier = { upTo: number; price: number };

/** how many seats fall in each tier, and what they cost */
export function bill(seats: number, tiers: Tier[]) {
  return tiers.map((t, i) => {
    const from = i ? tiers[i - 1].upTo : 0,
      count = Math.max(0, Math.min(seats, t.upTo) - from);
    return { from: from + 1, upTo: t.upTo, price: t.price, count, cost: count * t.price };
  });
}
