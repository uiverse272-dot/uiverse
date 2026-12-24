"use client";

import { useId } from "react";
import { works } from "./data";

const clients = [
  { name: "Club for Patient Birders", year: "2018" },
  { name: "City Tram Company", year: "2019" },
  { name: "Sint-Joris market", year: "2020" },
  { name: "Circus Pepermunt", year: "2021" },
  { name: "North Line ferries", year: "2022" },
];
const wave = works.find((w) => w.id === "wave")!;

export function About() {
  const id = useId();
  return (
    <section>
      <div className="cloth-pg">
        <h1>Mostly pencils, then looms</h1>
        <div className="cloth-bio">
          <svg viewBox="0 0 500 560" aria-hidden="true">
            <defs>
              <pattern
                id={id}
                width="120"
                height="120"
                patternUnits="userSpaceOnUse"
                patternTransform="scale(.9)"
                dangerouslySetInnerHTML={{ __html: wave.draw(...wave.ways[2]) }}
              />
            </defs>
            <path fill="#f4c430" d="M0 0h500v560H0z" />
            <path d="M60 560q0-190 190-190t190 190z" fill={`url(#${id})`} />
            <path d="M214 300h72v90q-36 36-72 0z" fill="#b9764f" />
            <path d="M160 210q0-90 90-90t90 90v40q0 90-90 90t-90-90z" fill="#c98660" />
            <path d="M140 250q-24-170 110-170t110 170q-10-100-60-110-90 30-130 0-24 40-30 110z" fill="#161412" />
            <circle cx="250" cy="66" r="42" fill="#161412" />
            <path d="M196 50l130 22" stroke="#e2502c" strokeWidth="12" strokeLinecap="round" />
            <g fill="none" stroke="#161412" strokeWidth="7">
              <circle cx="212" cy="232" r="30" />
              <circle cx="288" cy="232" r="30" />
              <path d="M242 230h16" />
            </g>
            <path d="M224 290q26 20 52 0" fill="none" stroke="#161412" strokeWidth="6" strokeLinecap="round" />
          </svg>
          <div>
            <p>
              I start every pattern by walking. The Heron came from a ditch, Tramlines from missing the last tram. I draw by hand until the
              shape works upside down, because on a coat half of it will be.
            </p>
            <p>
              Then I sit with weavers and printers and listen to why it can&apos;t be done. That part takes the longest and is usually where
              it gets good.
            </p>
            <p>I trained in Ghent, worked six years in a mill, and have run my own table since 2016.</p>
            <ul>
              {clients.map((c) => (
                <li key={c.name}>
                  <span>{c.name}</span>
                  <span>{c.year}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
