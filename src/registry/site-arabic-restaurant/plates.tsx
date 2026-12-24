import { Fragment, type ReactNode } from "react";
import type { DishId } from "./data";

/** `n` things around a circle. */
const ring = (n: number, draw: (i: number, turn: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <Fragment key={i}>{draw(i, (i / n) * 6.2832)}</Fragment>);
const at = (far: number, turn: number) => [+(Math.cos(turn) * far).toFixed(1), +(Math.sin(turn) * far).toFixed(1)];

/** Every dish, drawn around its own centre: the rim's colour, then the food. */
const food: Record<DishId, [rim: string, inside: ReactNode]> = {
  kebab: [
    "#7d1730",
    <>
      <circle r="66" fill="#8f1d2f" />
      {ring(7, (i, a) => {
        const [x, y] = at(i ? 40 : 0, a);
        return (
          <>
            <circle cx={x} cy={y} r="17" fill="#5b2a1a" />
            <circle cx={x - 5} cy={y - 5} r="5" fill="#8a4a2e" />
          </>
        );
      })}
      {ring(9, (i, a) => {
        const [x, y] = at(54, a + 0.3);
        return <ellipse cx={x} cy={y} rx="6" ry="3.4" fill="#f6dfa8" transform={`rotate(${i * 50} ${x} ${y})`} />;
      })}
    </>,
  ],
  mutabbal: [
    "#2f5d62",
    <>
      <circle r="68" fill="#e8d6b0" />
      <path d="M-44-6q20-40 60-26t30 44-50 30-40-48z" fill="#d6bd8c" />
      <path d="M-20 0q14-20 36-8" stroke="#a8b95f" strokeWidth="7" fill="none" strokeLinecap="round" />
      {ring(14, (i, a) => {
        const [x, y] = at(18 + ((i * 7) % 38), a * 2.1);
        return <circle cx={x} cy={y} r="5" fill="#c21f3a" />;
      })}
    </>,
  ],
  fattoush: [
    "#a8b95f",
    <>
      <circle r="68" fill="#6f9a3f" />
      {ring(9, (i, a) => {
        const [x, y] = at(44, a);
        return <path d={`M${x} ${y}q14-22 26 0-12 22-26 0z`} fill="#93bf55" transform={`rotate(${i * 40} ${x} ${y})`} />;
      })}
      {ring(6, (_, a) => {
        const [x, y] = at(30, a + 0.5);
        return (
          <>
            <circle cx={x} cy={y} r="11" fill="#d8352a" />
            <circle cx={x} cy={y} r="6" fill="#f07a5e" />
          </>
        );
      })}
      {ring(5, (i, a) => {
        const [x, y] = at(50, a);
        return <path d={`M${x - 9} ${y - 9}h18v18h-18z`} fill="#dfa04a" transform={`rotate(${i * 31} ${x} ${y})`} />;
      })}
    </>,
  ],
  maqluba: [
    "#eda31d",
    <>
      <circle r="64" fill="#e9c16a" />
      {ring(8, (_, a) => {
        const [x, y] = at(42, a);
        return (
          <>
            <circle cx={x} cy={y} r="17" fill="#4a2440" />
            <circle cx={x} cy={y} r="12" fill="#d9b483" />
          </>
        );
      })}
      <circle r="18" fill="#f3e3c0" />
      {ring(5, (_, a) => {
        const [x, y] = at(9, a);
        return <circle cx={x} cy={y} r="6" fill="#fffaf0" />;
      })}
    </>,
  ],
  fish: [
    "#3c7fa0",
    <>
      <circle r="68" fill="#c98f45" />
      <path d="M-50 4q36-42 76-8l24-18v48L26 10q-40 32-76-6z" fill="#7fa9b8" />
      <circle cx="-32" cy="0" r="4" />
      <path d="M-10-14q10 16 0 30M6-14q10 16 0 28" stroke="#fffaf0" strokeWidth="3" fill="none" />
      <circle cx="26" cy="38" r="15" fill="#f6d43c" />
      <path d="M26 23v30M11 38h30M16 28l20 20M36 28L16 48" stroke="#fffaf0" strokeWidth="2" />
    </>,
  ],
  awwama: [
    "#e58fa0",
    <>
      {ring(9, (i) => {
        const [x, y] = i < 6 ? at(42, (i / 6) * 6.283) : at(14, (i / 3) * 6.283);
        return (
          <>
            <circle cx={x} cy={y} r="20" fill="#c9782b" />
            <circle cx={x - 6} cy={y - 7} r="7" fill="#efb35a" />
          </>
        );
      })}
      {ring(7, (_, a) => {
        const [x, y] = at(62, a);
        return <path d={`M${x} ${y}q9-13 16 0-7 13-16 0z`} fill="#c93a5c" />;
      })}
    </>,
  ],
  lentil: [
    "#c9582b",
    <>
      <circle r="70" fill="#e39a2b" />
      <path d="M-40 10q20-30 40-10t40-10" stroke="#fffaf0" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M10 30q12-14 24 0-12 14-24 0zM-30-26q12-14 24 0-12 14-24 0z" fill="#6f9a3f" />
    </>,
  ],
  kunafa: [
    "#6f9a3f",
    <>
      <circle r="66" fill="#e5761c" />
      <circle r="66" fill="none" stroke="#b9530f" strokeWidth="5" strokeDasharray="6 5" />
      {ring(26, (i, a) => {
        const [x, y] = at(8 + ((i * 11) % 34), a * 3);
        return <circle cx={x} cy={y} r="4.5" fill="#6f9a3f" />;
      })}
      <path d="M0 0L66 0A66 66 0 0 1 46 47z" fill="#fff3d0" />
    </>,
  ],
};

/** A plate, 196 across, around 0 0. */
export function Plate({ dish }: { dish: DishId }) {
  const [rim, inside] = food[dish];
  return (
    <>
      <circle r="98" fill={rim} />
      <circle r="84" fill="#fffaf0" />
      {ring(20, (_, a) => {
        const [x, y] = at(91, a);
        return <circle cx={x} cy={y} r="3" fill="#fffaf0" />;
      })}
      {inside}
    </>
  );
}
