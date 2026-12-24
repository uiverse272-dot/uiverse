"use client";

import { useKept } from "../_site/kept";
import { useSite } from "../_site/router";
import { dishes } from "./data";
import { Plate } from "./plates";

/** Where the first six dishes stand on the table, and how big. */
const spots = [
  [180, 160, 1.12],
  [410, 130, 0.9],
  [590, 230, 0.98],
  [390, 335, 1.18],
  [170, 420, 1.05],
  [580, 450, 1],
];

/** The dish being looked at, for the table and the words beside it. */
export const useLook = () => useKept("look", 0);

export function Table() {
  const [look, setLook] = useLook(),
    { go } = useSite();
  return (
    <svg className="simat-table" viewBox="0 0 700 620" role="group" aria-label="مائدة عليها ستة أطباق">
      <rect x="10" y="20" width="680" height="580" rx="30" fill="#a8b95f" />
      <path d="M10 80h680M10 540h680" stroke="#fffaf0" strokeWidth="5" strokeDasharray="14 10" />
      <rect x="34" y="104" width="632" height="412" fill="none" stroke="#7d1730" strokeWidth="4" />
      {spots.map(([x, y, size], i) => (
        /* point at a dish, tap it or tab to it to read about it; Enter opens the menu */
        <g
          key={dishes[i].id}
          className={i === look ? "simat-d simat-on" : "simat-d"}
          tabIndex={0}
          role="button"
          aria-label={dishes[i].name}
          transform={`translate(${x} ${y}) scale(${size})`}
          onPointerOver={() => setLook(i)}
          onFocus={() => setLook(i)}
          onClick={() => setLook(i)}
          onKeyDown={(e) => {
            if (e.key === "Enter") go("menu");
          }}>
          <g>
            <Plate dish={dishes[i].id} />
          </g>
        </g>
      ))}
      <g transform="translate(395 545) rotate(-8)">
        <ellipse rx="86" ry="34" fill="#dfa862" />
        <ellipse rx="70" ry="24" fill="#efc98c" />
        <path d="M-30-6h12M10-10h12M-4 8h12M34 4h12" stroke="#b9783a" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
