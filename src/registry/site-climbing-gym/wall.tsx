"use client";

import { useEffect, useRef, useState } from "react";
import { useKept } from "../_site/kept";
import { Hold, type Colour, type Point } from "./parts";

/** The routes on the drawn wall, with their holds from the floor up. */
export const lines: { colour: Colour; grade: number; about: string; holds: Point[] }[] = [
  {
    colour: "w",
    grade: 3,
    about: "White, grade 3. Big holds, close together. A ladder that somebody bent.",
    holds: [
      [150, 742],
      [214, 716],
      [138, 640],
      [226, 600],
      [150, 520],
      [236, 478],
      [160, 398],
      [244, 352],
      [170, 272],
      [250, 228],
      [204, 150],
    ],
  },
  {
    colour: "b",
    grade: 4,
    about: "Blue, grade 4. Easy until the corner, then you have to trust your left foot.",
    holds: [
      [300, 746],
      [366, 726],
      [318, 640],
      [396, 604],
      [330, 524],
      [420, 470],
      [372, 384],
      [470, 340],
      [420, 254],
      [512, 206],
      [470, 130],
    ],
  },
  {
    colour: "g",
    grade: 5,
    about: "Green, grade 5. It walks sideways before it goes anywhere. Be patient.",
    holds: [
      [452, 748],
      [520, 730],
      [494, 646],
      [576, 616],
      [560, 528],
      [640, 490],
      [592, 408],
      [664, 352],
      [600, 276],
      [660, 212],
      [610, 134],
    ],
  },
  {
    colour: "p",
    grade: 6,
    about: "Pink, grade 6. Small holds, long reaches, and a move everybody argues about.",
    holds: [
      [610, 750],
      [676, 726],
      [690, 632],
      [606, 570],
      [682, 470],
      [560, 440],
      [548, 326],
      [452, 300],
      [540, 192],
      [414, 176],
      [350, 96],
    ],
  },
  {
    colour: "y",
    grade: 7,
    about: "Yellow, grade 7. Our setter has done it once. There is no video.",
    holds: [
      [70, 746],
      [132, 700],
      [64, 590],
      [96, 470],
      [40, 372],
      [108, 262],
      [300, 306],
      [318, 180],
      [120, 160],
      [290, 84],
      [200, 60],
    ],
  },
];

type Pose = [leftHand: Point, rightHand: Point, leftFoot: Point, rightFoot: Point];
/** Where the hands and feet are when the climber stands on hold `i`. */
const pose = (route: number, i: number): Pose => {
  const { holds } = lines[route],
    last = holds.length - 1;
  return [holds[Math.min(i + 3, last)], holds[Math.min(i + 2, last)], holds[Math.max(0, i - 1)], holds[i]];
};
const topOf = (route: number) => lines[route].holds.length - 4;
const STEP = 460;

/** Which route is picked, and the climber on it. `climb` sends them up another. */
export function useClimber() {
  const [route, setRoute] = useKept("route", 1),
    [at, setAt] = useKept("at", 3),
    [moving, setMoving] = useState<Pose>(),
    frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const climb = (next: number) => {
    const end = topOf(next);
    cancelAnimationFrame(frame.current);
    setRoute(next);
    setAt(end);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setMoving(undefined);
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(Math.max(0, now - began) / STEP, end),
        i = Math.min(Math.floor(t), end - 1),
        k = 1 - (1 - Math.min(1, (t - i) * 1.25)) ** 3;
      const from = pose(next, i),
        to = pose(next, i + 1);
      /* one side moves first, then the other */
      const limb = (n: number): Point => {
        const m = n % 2 ? Math.max(0, k * 1.6 - 0.6) : Math.min(1, k * 1.6);
        return [from[n][0] + (to[n][0] - from[n][0]) * m, from[n][1] + (to[n][1] - from[n][1]) * m];
      };
      setMoving(t < end ? [limb(0), limb(1), limb(2), limb(3)] : undefined);
      if (t < end) frame.current = requestAnimationFrame(step);
    };
    step(began);
  };
  return { route, climb, pose: moving ?? pose(route, at) };
}

export function Wall({ route, pose: now }: { route: number; pose: Pose }) {
  return (
    <svg className="climb-wall" viewBox="0 0 760 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true" data-on={route}>
      <path d="M0 0h760v800H0z" fill="#0f3d49" />
      <path d="M0 0h260l80 330L0 520z" fill="#124552" />
      <path d="M260 0h270l90 250-280 80z" fill="#1a5666" />
      <path d="M530 0h230v420L620 250z" fill="#114350" />
      <path d="M340 330l280-80 140 170v230L470 580z" fill="#16505f" />
      <path d="M0 520l340-190 130 250-190 220H0z" fill="#0d3843" />
      <path d="M470 580l290 70v150H280z" fill="#124552" />
      {Array.from({ length: 90 }, (_, i) => (
        <circle key={i} cx={40 + (i % 10) * 76} cy={40 + Math.floor(i / 10) * 84} r="2.6" fill="#0a2c35" />
      ))}
      {lines.map((l, r) => (
        <g key={l.colour} className={r === route ? "climb-h climb-on" : "climb-h"}>
          {l.holds.map(([x, y], i) => (
            <Hold
              key={i}
              x={x}
              y={y}
              seed={i + r * 3}
              colour={l.colour}
              big={l.colour === "w" || l.colour === "b" || i === l.holds.length - 1}
            />
          ))}
        </g>
      ))}
      <Climber pose={now} />
    </svg>
  );
}

const round = (n: number) => Math.round(n * 100) / 100;
/** An arm or a leg from a to b. The closer they are, the more it bends. */
const bend = ([ax, ay]: Point, [bx, by]: Point, side: 1 | -1) => {
  const dx = bx - ax,
    dy = by - ay,
    long = Math.hypot(dx, dy) || 1,
    s = Math.max(0, 66 - long / 2.4) * side;
  return `M${[ax, ay].map(round)}Q${[(ax + bx) / 2 - (dy / long) * s, (ay + by) / 2 + (dx / long) * s, bx, by].map(round)}`;
};

/** Two hands and two feet on holds, and a body hung between them. */
function Climber({ pose: [a, b, c, d] }: { pose: Pose }) {
  const [lh, rh] = a[0] > b[0] ? [b, a] : [a, b],
    [lf, rf] = c[0] > d[0] ? [d, c] : [c, d];
  const hx = (lh[0] + rh[0]) / 2,
    fx = (lf[0] + rf[0]) / 2,
    top: Point = [hx * 0.6 + fx * 0.4, Math.max(lh[1], rh[1]) + 46];
  const hip: Point = [hx * 0.35 + fx * 0.65, Math.min(top[1] + 70, (top[1] + Math.min(lf[1], rf[1])) / 2 + 30)];
  return (
    <g>
      <g className="climb-limb" stroke="#f0b48a" strokeWidth="13">
        <path d={bend([top[0] - 15, top[1] + 6], lh, 1)} />
        <path d={bend([top[0] + 15, top[1] + 6], rh, -1)} />
      </g>
      <g className="climb-limb" stroke="#232a5c" strokeWidth="17">
        <path d={bend([hip[0] - 8, hip[1]], lf, 1)} />
        <path d={bend([hip[0] + 8, hip[1]], rf, -1)} />
      </g>
      <path className="climb-limb" d={`M${top.map(round)}L${hip.map(round)}`} stroke="#ff6b3d" strokeWidth="42" />
      <circle cx={round(top[0])} cy={round(top[1] - 24)} r="20" fill="#3a1f16" />
      <circle cx={round(top[0] + 13)} cy={round(top[1] - 40)} r="9" fill="#3a1f16" />
      <g fill="#1a1d38">
        <ellipse cx={lf[0]} cy={lf[1]} rx="14" ry="8" />
        <ellipse cx={rf[0]} cy={rf[1]} rx="14" ry="8" />
      </g>
      <g fill="#f0b48a">
        <circle cx={lh[0]} cy={lh[1]} r="9" />
        <circle cx={rh[0]} cy={rh[1]} r="9" />
      </g>
    </g>
  );
}
