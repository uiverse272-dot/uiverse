export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  shifts = ["", "Open", "Middle", "Close"];
export const HOURS = 8,
  BUDGET = 3400;

/** `most`: the shifts they want at most. `off`: days they can't do, 0 is Monday. */
type Person = { name: string; job: string; pay: number; most: number; off: number[] };
export const crew: Person[] = [
  { name: "Mina", job: "Kitchen", pay: 15, most: 5, off: [] },
  { name: "Tobias", job: "Floor", pay: 13, most: 4, off: [0] },
  { name: "Adaeze", job: "Barista", pay: 14, most: 5, off: [6] },
  { name: "Lucho", job: "Barista", pay: 14, most: 4, off: [] },
  { name: "Wren", job: "Floor", pay: 13, most: 3, off: [2, 3] },
  { name: "Priya", job: "Kitchen", pay: 15, most: 5, off: [5] },
  { name: "Sam", job: "Weekends", pay: 12, most: 4, off: [1, 2] },
];

/** How many of each shift a day needs, in the order of `shifts`. */
const need = [0, 1, 1, 2];

/** A row for each person, a shift for each day: 0 is off, the rest are in `shifts`. */
export type Plan = number[][];
export const start: Plan = [
  [1, 1, 1, 0, 3, 1, 0],
  [0, 3, 3, 0, 0, 3, 0],
  [3, 2, 0, 1, 1, 0, 0],
  [3, 0, 2, 0, 0, 2, 3],
  [0, 0, 0, 0, 0, 0, 1],
  [2, 3, 0, 0, 2, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
];

export const worked = (row: number[]) => row.filter(Boolean).length;
export const wages = (plan: Plan) => plan.reduce((sum, row, i) => sum + worked(row) * HOURS * crew[i].pay, 0);

/** The shifts a day still needs: which one, and how many. */
export const missing = (plan: Plan, day: number) =>
  [1, 2, 3].map((shift) => ({ shift, n: need[shift] - plan.filter((row) => row[day] === shift).length })).filter((m) => m.n > 0);

/** What's wrong with a plan, and which squares it's about. */
export function troubles(plan: Plan) {
  const found: { says: string; cells: string[] }[] = [];
  plan.forEach((row, i) => {
    const { name, most, off } = crew[i],
      n = worked(row);
    row.forEach((shift, d) => {
      if (shift === 3 && row[d + 1] === 1)
        found.push({ says: `${name} closes on ${days[d]} and opens on ${days[d + 1]}.`, cells: [`${i}-${d}`, `${i}-${d + 1}`] });
      if (shift && off.includes(d)) found.push({ says: `${name} can't do ${days[d]}.`, cells: [`${i}-${d}`] });
    });
    if (n > most) found.push({ says: `${name} has ${n} shifts and asked for ${most} at most.`, cells: [] });
  });
  return found;
}

/**
 * Fills the week one place at a time, hardest shift first, stepping back when nobody is left. Whoever already has the
 * shift is asked first, so the plan changes as little as it can. Null when it can't be done.
 */
export function finish(was: Plan): Plan | null {
  const next = was.map(() => Array<number>(7).fill(0)),
    used = crew.map(() => 0);
  const places = days.flatMap((_, day) =>
    need
      .flatMap((n, shift) => Array<number>(n).fill(shift))
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))
      .map((shift) => [day, shift]),
  );
  let tries = 0;
  const free = (i: number, day: number, shift: number) =>
    !next[i][day] && used[i] < crew[i].most && !crew[i].off.includes(day) && !(shift === 1 && next[i][day - 1] === 3);
  const put = (n: number): boolean => {
    if (n === places.length) return true;
    if (++tries > 2e5) return false;
    const [day, shift] = places[n];
    const who = crew
      .map((_, i) => i)
      .filter((i) => free(i, day, shift))
      .sort((a, b) => +(was[b][day] === shift) - +(was[a][day] === shift) || used[a] / crew[a].most - used[b] / crew[b].most);
    for (const i of who) {
      next[i][day] = shift;
      used[i]++;
      if (put(n + 1)) return true;
      next[i][day] = 0;
      used[i]--;
    }
    return false;
  };
  return put(0) ? next : null;
}
/** Close is the hardest to fill, then open. */
const order = [3, 1, 2];
