"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { SiteLink } from "../_site/router";
import { blue as b, ink as k, lamp as o, person as man, yellow as y } from "./art";

/** Seven rooms, ground floor first. */
const rooms = [
  <>
    <path d="M20 90V50h70v40zM34 50V36h42v14z" fill={b} />
    {man(150, o)}
    <path d="M200 90V30h8v60z" fill={k} />
    <path d="M204 30q-26-20-30 4 22 4 30-4 10-26 32-6-14 14-32 6z" fill="#4f8a55" />
  </>,
  <>
    <path d="M20 90V62h90v28zM126 90V62h64v28z" fill={y} />
    <path d="M34 62q12-22 24 0zM74 62q12-22 24 0zM146 62q12-22 24 0z" fill={o} />
    {man(210, b)}
  </>,
  <>
    <path d="M16 60h110v6h-6v24h-5V66H27v24h-5V66h-6zM150 60h80v6h-5v24h-5V66h-60v24h-5V66h-5z" fill={k} />
    <path d="M40 60V38h34v22zM176 60V40h30v20z" fill={b} />
    {man(100, o)}
  </>,
  <>
    <path d="M20 90V20h60v70zM86 90V20h60v70z" fill="#7a4a2e" />
    <path d="M26 28h48v12H26zM26 46h48v12H26zM26 64h48v12H26zM92 28h48v12H92zM92 46h48v12H92zM92 64h48v12H92z" fill={y} />
    {man(190, b)}
  </>,
  <>
    <path d="M20 90V58q0-8 10-8h90q10 0 10 8v32z" fill={o} />
    <path d="M30 56h40v18H30zM80 56h40v18H80z" fill="#ff8a63" />
    <path d="M170 90V40h50v50z" fill={k} />
    <path d="M176 46h38v26h-38z" fill={b} />
  </>,
  <>
    <path d="M30 90l20-40h60l20 40z" fill={b} />
    {man(66, y)}
    <path d="M170 90V66h60v24zM176 66V52h12v14zM196 66V44h12v22z" fill={o} />
  </>,
  <>
    <path d="M0 90V74h250v16z" fill="#4f8a55" />
    <path d="M40 74q14-40 28 0zM90 74q10-30 20 0z" fill="#38693f" />
    {man(150, o)}
    <circle cx="215" cy="30" r="15" fill={y} />
  </>,
];

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Lobby() {
  return (
    <section className="lift-lobby">
      <div>
        <h1>Going up since 1931</h1>
        <p className="lift-lead">
          Ostberg builds, fits and looks after lifts for buildings of three floors to sixty. Our first one still runs, in a hat shop in
          Tallinn.
        </p>
        <SiteLink className="lift-go" to="lifts">
          See what we build
        </SiteLink>
      </div>
      <Tower />
      <div className="lift-facts">
        <p>
          <b>11,400</b>lifts in our care across nine countries
        </p>
        <p>
          <b>41 minutes</b>average wait for an engineer in a city
        </p>
        <p>
          <b>640 people</b>and one retired cat called Counterweight
        </p>
        <p>
          <b>Family owned</b>by the third generation of Ostbergs
        </p>
      </div>
    </section>
  );
}

/** The drawing: call the car to a floor and it shuts its doors, travels and opens them again. */
function Tower() {
  const [floor, setFloor] = useState(0),
    [open, setOpen] = useState(true),
    [called, setCalled] = useState<number>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const call = useCallback((to: number) => {
    clearTimeout(timer.current);
    setCalled(to);
    setOpen(false);
    timer.current = setTimeout(
      () => {
        setFloor(to);
        timer.current = setTimeout(
          () => {
            setOpen(true);
            setCalled(undefined);
          },
          calm() ? 0 : 1700,
        );
      },
      calm() ? 0 : 420,
    );
  }, []);

  /* one ride by itself, to show that it moves */
  useEffect(() => {
    timer.current = setTimeout(() => call(4), 900);
    return () => clearTimeout(timer.current);
  }, [call]);

  return (
    <div className="lift-tower" role="group" aria-label="Call the lift">
      {rooms
        .map((room, i) => (
          <div key={i} className="lift-fl" style={{ order: 6 - i }}>
            <svg viewBox="0 0 250 90" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
              {room}
            </svg>
            <button
              type="button"
              className={called === i ? "lift-on" : undefined}
              aria-label={`Call the lift to floor ${i}`}
              onClick={() => call(i)}>
              {i}
            </button>
          </div>
        ))
        .reverse()}
      <div className="lift-shaft" style={{ "--f": floor } as CSSProperties}>
        <div className={open ? "lift-car lift-open" : "lift-car"}>
          <svg viewBox="0 0 40 64" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <path d="M8 64V40q0-14 12-14t12 14v24z" fill="#4b7f8c" />
            <circle cx="20" cy="15" r="9" fill="#c98f6a" />
          </svg>
        </div>
      </div>
    </div>
  );
}
