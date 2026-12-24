"use client";

import { useState, type ReactNode } from "react";

/** Rows of lit windows in a building. */
const win = (x: number, y: number, w: number, h: number) => {
  let d = "";
  for (let j = y + 8; j < y + h - 10; j += 14) for (let i = x + 7; i < x + w - 8; i += 14) d += `M${i} ${j}h6v7h-6z`;
  return <path d={d} fill="#dfe3da" />;
};

const jobs: { name: string; floors: number; year: string; about: string; art: ReactNode }[] = [
  {
    name: "Hat shop, Tallinn",
    floors: 3,
    year: "1931",
    about: "Our first lift. We replaced the rope six times and the light bulb about two hundred.",
    art: (
      <>
        <path d="M20 400v-70h80v70zM12 330l48-34 48 34z" fill="currentColor" />
        {win(20, 336, 80, 60)}
      </>
    ),
  },
  {
    name: "Port hospital, Rotterdam",
    floors: 9,
    year: "1978",
    about: "Nine Mules in one core. Beds, laundry and lunch each have their own, so nothing waits for the soup.",
    art: (
      <>
        <path d="M10 400V220h100v180z" fill="currentColor" />
        {win(10, 224, 100, 176)}
      </>
    ),
  },
  {
    name: "Corniche Court, Alexandria",
    floors: 22,
    year: "1996",
    about: "Salt air eats steel, so everything outside the car here is bronze.",
    art: (
      <>
        <path d="M22 400V120q38-40 76 0v280z" fill="currentColor" />
        {win(22, 130, 76, 270)}
      </>
    ),
  },
  {
    name: "Library tower, Turin",
    floors: 14,
    year: "2012",
    about: "Two Lanterns run past eleven floors of books. The dimmed lights come on only when someone is inside.",
    art: (
      <>
        <path d="M30 400V180h30v-30h36v250z" fill="currentColor" />
        {win(30, 190, 66, 210)}
      </>
    ),
  },
  {
    name: "Sky gardens, Lagos",
    floors: 41,
    year: "2023",
    about: "Our tallest. The cars slow down at every garden so you can smell what's in flower.",
    art: (
      <>
        <path d="M34 400V20h52v380z" fill="currentColor" />
        <path d="M26 120h68v8H26zM26 230h68v8H26zM26 330h68v8H26z" fill="#4f8a55" />
        {win(34, 30, 52, 370)}
      </>
    ),
  },
];

export function Projects() {
  const [open, setOpen] = useState(4),
    job = jobs[open];
  return (
    <section>
      <div className="lift-head">
        <h1>Where you may have met us</h1>
        <p className="lift-lead">Five buildings, drawn to the same scale. Pick one.</p>
      </div>
      <div className="lift-build">
        {jobs.map((j, i) => (
          <button key={j.name} type="button" aria-label={j.name} aria-pressed={i === open} onClick={() => setOpen(i)}>
            <svg viewBox="0 0 120 400" aria-hidden="true">
              {j.art}
            </svg>
          </button>
        ))}
      </div>
      <div className="lift-job" aria-live="polite">
        <h2>{job.name}</h2>
        <div>
          <p className="lift-lead">{job.about}</p>
          <p>
            {job.floors} floors, fitted in {job.year}
          </p>
        </div>
      </div>
    </section>
  );
}
