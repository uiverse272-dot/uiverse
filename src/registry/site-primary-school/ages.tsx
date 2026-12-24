"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";

/** The three ages the whole site can talk about. */
export const ages = [
  { years: 4, year: "Reception" },
  { years: 7, year: "Year 3" },
  { years: 10, year: "Year 6" },
];

/** Which of the `ages` is picked, on every page. */
export const useAge = () => useKept("age", 0);

export function AgePicker({ small }: { small?: boolean }) {
  const [age, setAge] = useAge(),
    group = useId();
  return (
    <div className={small ? "tallow-ages tallow-sm" : "tallow-ages"} role="radiogroup" aria-label="Age">
      {ages.map((a, i) => (
        <label key={a.years}>
          <input
            className="tallow-vh"
            type="radio"
            name={group}
            aria-label={`${a.years} years old, ${a.year}`}
            checked={i === age}
            onChange={() => setAge(i)}
          />
          {a.years}
        </label>
      ))}
    </div>
  );
}

export function AnotherAge() {
  return (
    <div className="tallow-bar">
      <span>Another age:</span>
      <AgePicker small />
    </div>
  );
}

const shapes = ["M28 0a28 28 0 1 1 0 56a28 28 0 1 1 0-56z", "M0 0h56v56H0z", "M0 56V28a28 28 0 0 1 56 0v28z", "M0 56L28 0l28 56z"],
  colours = ["#ffc51f", "#e2392b", "#1f5bd8", "#178a52"];
/** A toy block beside a line of text. */
export const Bit = ({ n }: { n: number }) => (
  <svg viewBox="0 0 56 56" aria-hidden="true">
    <path d={shapes[n % 4]} fill={colours[n % 4]} />
  </svg>
);
