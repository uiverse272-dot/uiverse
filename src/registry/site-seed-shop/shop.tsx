"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { seeds, type Seed } from "./data";
import { Tile } from "./packet";

const kinds = ["Everything", "Root", "Fruit", "Leaf", "Pod"];
const orders: Record<string, { name: string; by: (a: Seed, b: Seed) => number }> = {
  name: { name: "Name", by: (a, b) => a.name.localeCompare(b.name) },
  low: { name: "Lowest price", by: (a, b) => a.price - b.price },
  fast: { name: "Quickest to eat", by: (a, b) => a.days - b.days },
};

export function Shop() {
  const [kind, setKind] = useKept("kind", kinds[0]),
    [order, setOrder] = useKept("order", "name"),
    group = useId();
  const shelf = seeds.filter((s) => kind === kinds[0] || s.kind === kind).sort(orders[order].by);
  return (
    <section>
      <div className="seed-w seed-pg">
        <h1>All the seeds</h1>
        <div className="seed-tools">
          <fieldset>
            <legend className="seed-vh">Kind</legend>
            {kinds.map((k) => (
              <label key={k}>
                <input className="seed-vh" type="radio" name={group} checked={k === kind} onChange={() => setKind(k)} />
                {k}
              </label>
            ))}
          </fieldset>
          <label>
            Sort by{" "}
            <select value={order} onChange={(e) => setOrder(e.target.value)}>
              {Object.entries(orders).map(([id, o]) => (
                <option key={id} value={id}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <p role="status">{`${shelf.length} packets`}</p>
        </div>
        <div className="seed-grid">
          {shelf.map((s) => (
            <Tile key={s.id} seed={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
