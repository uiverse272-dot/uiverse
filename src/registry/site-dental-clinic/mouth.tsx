import type { KeyboardEvent } from "react";

export type Spot = "Front" | "Back" | "Wise" | "Gum";

export const spots: Record<Spot, { name: string; about: string; need: string }> = {
  Front: { name: "Front teeth", about: "Often it's a chip or a worn edge. Usually fixed in one visit with no needle.", need: "Filling" },
  Back: {
    name: "Back teeth",
    about:
      "A dull ache when you chew is often an old filling. A sharp one with cold drinks may be a new hole. Both are ordinary and quick.",
    need: "Filling",
  },
  Wise: {
    name: "Right at the back",
    about: "Probably a wisdom tooth making an entrance. We take a picture first. Many of them settle down by themselves.",
    need: "Wisdom tooth out",
  },
  Gum: {
    name: "Gums",
    about: "If they bleed when you brush, keep brushing, gently. A good clean and two weeks normally sorts it out.",
    need: "Clean and polish",
  },
};

/** Twelve teeth around half a mouth: the top half goes up from y (s is -1), the bottom half down. */
const teeth = (y0: number, s: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const turn = Math.PI * (0.04 + (0.92 * i) / 11),
      fromBack = Math.min(i, 11 - i);
    const x = +(200 - Math.cos(turn) * 138).toFixed(3),
      y = +(y0 + s * Math.sin(turn) * 118).toFixed(3),
      w = [25, 23, 22, 18, 15, 16][fromBack];
    return {
      x,
      y,
      w,
      turn: +(-s * (90 - turn * 57.3)).toFixed(3),
      spot: (fromBack === 0 ? "Wise" : fromBack < 4 ? "Back" : "Front") as Spot,
    };
  });
const all = [...teeth(186, -1), ...teeth(234, 1)];

/** The mouth. One tooth of each kind is the button a keyboard and a screen reader get; every tooth can be tapped. */
export function Mouth({ sore, onPick }: { sore?: Spot; onPick: (spot: Spot) => void }) {
  const button = (spot: Spot) => ({
    role: "button",
    tabIndex: 0,
    "aria-label": spots[spot].name,
    "aria-pressed": sore === spot,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      onPick(spot);
    },
  });
  return (
    <svg className="tooth-mouth" viewBox="0 0 400 420" role="group" aria-label="Mouth, pick the sore spot">
      <path d="M200 10C330 10 392 90 392 210S330 410 200 410 8 330 8 210 70 10 200 10z" fill="#d6455a" />
      <path
        d="M200 30c118 0 170 76 170 166H30C30 106 82 30 200 30zM200 390c118 0 170-76 170-166H30c0 90 52 166 170 166z"
        style={{ fill: "#f0837d", stroke: "none" }}
        onClick={() => onPick("Gum")}
        {...button("Gum")}
      />
      <path d="M86 190q0-84 114-84t114 84zM86 230q0 84 114 84t114-84z" fill="#8a1f3a" />
      <path d="M130 236q70-26 140 0 6 66-70 66t-70-66z" fill="#ff9d9a" />
      {all.map((t, i) => (
        <rect
          key={i}
          x={t.x - t.w}
          y={t.y - 19}
          width={t.w * 2}
          height="38"
          rx="13"
          transform={`rotate(${t.turn} ${t.x} ${t.y})`}
          style={{ cursor: "pointer", stroke: "var(--ink)", strokeWidth: 4, fill: t.spot === sore ? "#3047d6" : "#fff" }}
          onClick={() => onPick(t.spot)}
          {...(all.findIndex((x) => x.spot === t.spot) === i ? button(t.spot) : { "aria-hidden": true })}
        />
      ))}
    </svg>
  );
}
