"use client";

import { useId, type ComponentProps } from "react";

/** A row of choices, one at a time. */
export function Pick<T extends string | number>({
  options,
  value,
  onPick,
}: {
  options: [value: T, name: string][];
  value: T;
  onPick: (value: T) => void;
}) {
  const group = useId();
  return (
    <div className="shurfa-seg">
      {options.map(([v, name]) => (
        <label key={v}>
          <input className="shurfa-vh" type="radio" name={group} checked={v === value} onChange={() => onPick(v)} />
          {name}
        </label>
      ))}
    </div>
  );
}

export const Facts = ({ facts, ...rest }: { facts: [string, string][] } & ComponentProps<"dl">) => (
  <dl className="shurfa-facts" {...rest}>
    {facts.map(([name, value]) => (
      <div key={name}>
        <dt>{name}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);
