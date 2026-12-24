"use client";

import { useState, type CSSProperties } from "react";
import { useBasket } from "./basket-store";
import { money, months, seeds } from "./data";
import { Packet } from "./packet";

const inside = { Fruit: 20, Pod: 45, Root: 200, Leaf: 200 };

export function SeedPage({ item }: { item?: string }) {
  const seed = seeds.find((s) => s.id === item) ?? seeds[0],
    [many, setMany] = useState(1),
    { add } = useBasket();
  return (
    <section>
      <div className="seed-w seed-one" style={{ "--c": seed.paper } as CSSProperties}>
        <div className="seed-stage">
          <Packet seed={seed} />
        </div>
        <div>
          <h1>{seed.name}</h1>
          <p className="seed-lead">{seed.line}</p>
          <p className="seed-price" style={{ fontSize: 32 }}>
            {money(seed.price)}
          </p>
          <dl className="seed-facts">
            <div>
              <dt>Sow</dt>
              <dd className="seed-mo">
                <span className="seed-vh">{`${months[seed.from - 1]} to ${months[seed.to - 1]}`}</span>
                {months.map((m, i) => (
                  <i key={m} className={i + 1 >= seed.from && i + 1 <= seed.to ? "seed-on" : undefined} aria-hidden="true">
                    {m[0]}
                  </i>
                ))}
              </dd>
            </div>
            <div>
              <dt>Eat after</dt>
              <dd>{`${seed.days} days`}</dd>
            </div>
            <div>
              <dt>In the packet</dt>
              <dd>{`About ${inside[seed.kind]} seeds`}</dd>
            </div>
          </dl>
          <div className="seed-buy">
            <div className="seed-qty">
              <button type="button" aria-label="One less" onClick={() => setMany(Math.max(1, many - 1))}>
                −
              </button>
              <output>{many}</output>
              <button type="button" aria-label="One more" onClick={() => setMany(Math.min(20, many + 1))}>
                +
              </button>
            </div>
            <button type="button" className="seed-btn" onClick={() => add(seed.id, many)}>
              Add to basket
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
