"use client";

import { useId } from "react";

export type Colour = "w" | "b" | "g" | "p" | "y";
export type Point = [x: number, y: number];

/** One hold: a lumpy shape round x and y. `seed` decides which lump. */
export function Hold({ x, y, seed, colour, big }: { x: number; y: number; seed: number; colour: Colour; big?: boolean }) {
  const size = big ? 27 : 18;
  const corners = Array.from({ length: 7 }, (_, n): Point => {
    const turn = (n / 7) * 6.283 + seed,
      out = size * (0.72 + ((seed * 37 + n * 53) % 50) / 90);
    return [x + Math.cos(turn) * out * 1.18, y + Math.sin(turn) * out];
  });
  const middle = (a: Point, b: Point) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  const edge = corners.map((q, n) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${middle(q, corners[(n + 1) % 7])}`).join("");
  return (
    <>
      <path d={`M${middle(corners[6], corners[0])}${edge}z`} fill={`var(--${colour})`} />
      <circle cx={x} cy={y} r="3.6" fill="#0a2c35" opacity=".55" />
    </>
  );
}

/** A row of choices, one at a time. */
export function Chips<T extends string | number>({
  legend,
  options,
  value,
  onPick,
}: {
  legend: string;
  options: [value: T, name: string][];
  value: T;
  onPick: (value: T) => void;
}) {
  const group = useId();
  return (
    <fieldset>
      <legend className="climb-vh">{legend}</legend>
      <div className="climb-chips">
        {options.map(([v, name]) => (
          <label key={v}>
            <input className="climb-vh" type="radio" name={group} checked={v === value} onChange={() => onPick(v)} />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
