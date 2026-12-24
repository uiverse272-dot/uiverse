"use client";

import type { KeyboardEvent } from "react";
import { useKept } from "../_site/kept";
import { useSite } from "../_site/router";
import { rooms } from "./data";

/** Three floors of eight windows: the Captain has the top corners, the Sea faces left and the Lemon right. */
const windows = [0, 1, 2].flatMap((floor) =>
  Array.from({ length: 8 }, (_, i) => ({
    floor,
    i,
    x: 276 + i * 114,
    y: 118 + floor * 110,
    room: floor === 0 && (i === 0 || i === 7) ? "top" : i < 5 ? "sea" : "lemon",
  })),
);

export function Home() {
  const { go } = useSite(),
    [, setRoom] = useKept("room", "sea"),
    [lit, setLit] = useKept("lit", "");
  return (
    <section>
      <div className="mid-hero">
        <h1>Leave the shoes at the desk</h1>
        <svg className="mid-front" viewBox="0 0 1440 640" role="group" aria-label="The hotel. Pick a window to see its room">
          <path d="M0 0h1440v640H0z" fill="#f4bfc0" />
          <circle cx="1180" cy="190" r="110" fill="#d8371f" />
          <path d="M0 470h1440v170H0z" fill="#4fa6ad" />
          <path d="M250 90h940v410H250z" fill="#fbf4e4" />
          <path d="M230 70h980v26H230z" fill="#5c6430" />
          <g fill="#5c6430">
            <path d="M470 0h8v72h-8zM960 0h8v72h-8z" />
          </g>
          {windows.map((w, n) => {
            const room = rooms.find((r) => r.id === w.room)!,
              open = () => {
                setLit(`${w.floor}${w.i}`);
                setRoom(w.room);
                go(`rooms/${w.room}`);
              };
            /* one window of each kind is enough for a keyboard */
            const button = windows.findIndex((x) => x.room === w.room) === n && {
              tabIndex: 0,
              role: "button",
              "aria-label": `${room.name}, ${room.price} euros a night`,
              onKeyDown: (e: KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  open();
                }
              },
            };
            const { x, y } = w;
            return (
              <g key={n} className={lit === `${w.floor}${w.i}` ? "mid-win mid-on" : "mid-win"} onClick={open} {...button}>
                <path className="mid-g" d={`M${x} ${y}h90v70H${x}z`} fill={(w.floor * 5 + w.i * 3) % 4 ? "#7fa8a4" : "#ffe9ae"} />
                <path d={`M${x + 45} ${y}v70`} stroke="#fbf4e4" strokeWidth="5" />
                {(w.floor + w.i) % 3 ? <path d={`M${x} ${y}h22q4 40-22 70z`} fill="#d8371f" /> : null}
                <path d={`M${x - 6} ${y + 58}h102v26H${x - 6}z`} fill="#f4bfc0" />
                <path d={`M${x - 6} ${y + 62}h102`} stroke="#5c6430" strokeWidth="5" />
              </g>
            );
          })}
          <path d="M610 446h220v60H610z" fill="#23210f" />
          <path d="M590 430h260l24 22H566z" fill="#d8371f" />
          <g fill="#ffe9ae">
            <path d="M626 460h54v46h-54zM760 460h54v46h-54z" />
          </g>
          <path d="M130 500h1180l60 60H70z" fill="#fbf4e4" />
          <path d="M270 516h560l40 28H230z" fill="#a9d3cf" />
          <Palm x={90} y={520} size={1} />
          <Palm x={1330} y={530} size={1.1} />
          <Palm x={1240} y={500} size={0.7} />
          <Lounger x={960} colour="#d8371f" />
          <Lounger x={1080} colour="#5c6430" />
        </svg>
      </div>
      <div className="mid-under">
        <div className="mid-w">
          <div>
            <h2>Twenty-two rooms</h2>
            <p>Every one looks at the sea or at the lemon trees. The lemon side is quieter and smells better.</p>
          </div>
          <div>
            <h2>Open since 1961</h2>
            <p>The tiles, the lamps and the lift operator are original. Paolo turns 81 this summer and still knows your floor.</p>
          </div>
          <div>
            <h2>Ten minutes from the train</h2>
            <p>Follow the tram line to the end, then the sound of the pool. Bags can come by tricycle.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Palm({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-8 0q14-150-6-290h16q16 140 10 290z" fill="#a4552f" />
      <path
        d="M0-290q-90-40-130 40 70-30 130-30-70 20-80 100 60-60 84-96 30 40 80 90-4-80-70-96 60-10 120 40-30-90-134-48z"
        fill="#5c6430"
      />
    </g>
  );
}

function Lounger({ x, colour }: { x: number; colour: string }) {
  return (
    <>
      <path d={`M${x} 520h70l14-22`} stroke="#23210f" strokeWidth="5" fill="none" />
      <path d={`M${x + 36} 526v-76`} stroke="#23210f" strokeWidth="4" />
      <path d={`M${x - 20} 460q56-54 112 0z`} fill={colour} />
    </>
  );
}
