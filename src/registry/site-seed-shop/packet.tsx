"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SiteLink } from "../_site/router";
import { useBasket } from "./basket-store";
import { money, type Seed } from "./data";

const g = "#2f6b3f";
const arts: Record<Seed["art"], (colour: string) => ReactNode> = {
  round: (c) => (
    <>
      <path d="M100 70v150M100 120q-40-6-50-34 38-4 50 34M100 150q40-6 50-34-38-4-50 34" stroke={g} strokeWidth="6" fill="#4d9a3a" />
      {[
        [70, 176],
        [130, 190],
        [92, 214],
        [122, 146],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="21" fill={c} />
          <circle cx={x - 7} cy={y - 7} r="5" fill="#fff8" />
        </g>
      ))}
    </>
  ),
  root: (c) => (
    <>
      <path d="M100 146q-46-40-34-80 34 20 34 80M100 146q46-40 34-80-34 20-34 80M100 146V60" fill="#4d9a3a" stroke={g} strokeWidth="5" />
      <path d="M52 176c0-26 22-36 48-36s48 10 48 36c0 34-40 42-48 78-8-36-48-44-48-78z" fill={c} />
      <path d="M66 170q6-16 24-18" stroke="#fff8" strokeWidth="6" fill="none" strokeLinecap="round" />
    </>
  ),
  long: (c) => (
    <>
      <path
        d="M100 120q-30-20-36-64M100 120q30-20 36-64M100 120V48M100 90q-14-6-18-24M100 90q14-6 18-24"
        fill="none"
        stroke="#7fc04f"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path d="M70 126q30-16 60 0-6 80-30 124-24-44-30-124z" fill={c} />
      <path d="M76 150h22M106 172h18M84 196h16" stroke="#0002" strokeWidth="4" />
    </>
  ),
  squash: (c) => (
    <>
      <path d="M100 104V76q20-4 22-20" stroke={g} strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M100 104c40-14 62 24 56 68s-32 62-56 62-50-18-56-62 16-82 56-68z" fill={c} />
      <path d="M100 104q-30 60 0 130M100 104q30 60 0 130" stroke="#0002" strokeWidth="5" fill="none" />
      <path d="M60 98q18-24 40 2 22-26 40-2-40 14-80 0z" fill="#4d9a3a" />
    </>
  ),
  pod: (c) => (
    <>
      <path d="M100 60q-50 60 0 190M100 60q50 60 0 190" fill="none" stroke={g} strokeWidth="5" />
      {[
        [-1, 84],
        [1, 104],
      ].map(([side, y]) => (
        <g key={side} transform={`translate(100 ${y}) scale(${side} 1)`}>
          <path d="M0 0q60 16 52 110-60-20-52-110z" fill="#6db84a" />
          {[24, 48, 72].map((k) => (
            <circle key={k} cx={12 + k * 0.42} cy={k + 8} r="11" fill={c} />
          ))}
        </g>
      ))}
    </>
  ),
  chilli: (c) => (
    <>
      <path d="M100 60v90" stroke={g} strokeWidth="7" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(100 108) scale(${side} 1)`}>
          <path d="M2 6q26-14 36 8 6 70-26 118 2-60-10-126z" fill={c} />
          <path d="M0 4q20-20 40 8-20 6-40-8z" fill="#4d9a3a" />
        </g>
      ))}
      <path d="M100 82q-36-6-44-30 34 0 44 30zM100 82q36-6 44-30-34 0-44 30z" fill="#4d9a3a" />
    </>
  ),
  leaf: (c) =>
    [-52, 52, -26, 26, 0].map((turn) => (
      <g key={turn} transform={`rotate(${turn} 100 240)`}>
        <path d="M100 240c-50-50-44-130 0-160 44 30 50 110 0 160z" fill={c} stroke={g} strokeWidth="4" />
        <path d="M100 236V104" stroke={g} strokeWidth="4" />
      </g>
    )),
};

/** The papers dark enough to need pale lettering. */
const dark = ["#2f4a8a", "#2f6b3f", "#5c3b7a", "#e5402b", "#8a3fa0"];

/** The paper packet, printed with the seed's own colours, drawing and name. */
export function Packet({ seed }: { seed: Seed }) {
  const words = seed.name.split(" "),
    cut = Math.ceil(words.length / 2);
  return (
    <svg className="seed-pk" viewBox="0 0 200 300" aria-hidden="true">
      <path
        d="M4 12L12 4l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 4 4v288H4z"
        fill={seed.paper}
      />
      <ellipse cx="100" cy="160" rx="82" ry="104" fill="#fff8e6" />
      {arts[seed.art](seed.colour)}
      <path d="M4 236h192v60H4z" fill={seed.paper} />
      <g
        fill={dark.includes(seed.paper) ? "#fff3d6" : "#1f3320"}
        textAnchor="middle"
        fontFamily="Cooper Black, Bookman Old Style, Rockwell, Georgia, serif"
        fontWeight="700"
        fontSize="21"
        letterSpacing="-.6">
        <text x="100" y="260">
          {words.slice(0, cut).join(" ")}
        </text>
        <text x="100" y="283">
          {words.slice(cut).join(" ")}
        </text>
      </g>
    </svg>
  );
}

/** A packet on a shelf, with its price and an Add button. */
export function Tile({ seed }: { seed: Seed }) {
  const { add } = useBasket(),
    [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(0), 900);
    return () => clearTimeout(timer);
  }, [added]);
  return (
    <div className="seed-it">
      <SiteLink to={`seed/${seed.id}`}>
        <Packet seed={seed} />
        <h3>{seed.name}</h3>
      </SiteLink>
      <div className="seed-row">
        <span className="seed-price">{money(seed.price)}</span>
        <button
          type="button"
          aria-label={`Add ${seed.name}`}
          onClick={() => {
            add(seed.id);
            setAdded(added + 1);
          }}>
          {added ? "Added" : "Add"}
        </button>
      </div>
    </div>
  );
}
