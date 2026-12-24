"use client";

import { useState, type CSSProperties } from "react";

const parts = [
  { name: "Getting things out of the river", pence: 58, colour: "#1c7c8c" },
  { name: "Testing the water", pence: 17, colour: "#7dbb6b" },
  { name: "Boots, gloves and soup", pence: 14, colour: "#ffd45c" },
  { name: "Insurance and the dull bits", pence: 8, colour: "#ff6b4a" },
  { name: "Asking for more money", pence: 3, colour: "#0b3a48" },
];

/** The slices, each starting where the last one ended. */
const slices = parts.map((p, i) => {
  const from = -90 + parts.slice(0, i).reduce((sum, x) => sum + x.pence, 0) * 3.6,
    to = from + p.pence * 3.6;
  const at = (deg: number) => `${(Math.cos((deg * Math.PI) / 180) * 176).toFixed(1)} ${(Math.sin((deg * Math.PI) / 180) * 176).toFixed(1)}`;
  return `M0 0L${at(from + 0.6)}A176 176 0 ${p.pence > 50 ? 1 : 0} 1 ${at(to - 0.6)}z`;
});

export function Money() {
  const [over, setOver] = useState<number>();
  const point = (i: number) => ({ onPointerEnter: () => setOver(i), onPointerLeave: () => setOver(undefined) });
  return (
    <section>
      <div className="ebb-w ebb-pg">
        <h1>Where a pound goes</h1>
        <div className="ebb-money">
          <svg viewBox="-210 -210 420 420" role="img" aria-label="A pound coin cut by spending">
            <circle r="205" fill="#d8b04a" />
            <circle r="192" fill="#f0cf73" />
            {parts.map((p, i) => (
              <path
                key={p.name}
                d={slices[i]}
                fill={p.colour}
                style={{ opacity: over === undefined || over === i ? 1 : 0.3 }}
                {...point(i)}
              />
            ))}
            <circle r="64" fill="#f0cf73" />
            <text textAnchor="middle" y="30" fontSize="88" fontWeight="700" fontFamily="Rockwell, Roboto Slab, serif" fill="#0b3a48">
              £1
            </text>
          </svg>
          <ul>
            {parts.map((p, i) => (
              <li key={p.name} {...point(i)}>
                <i style={{ "--c": p.colour } as CSSProperties} />
                <span>{p.name}</span>
                <b>{p.pence}p</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
