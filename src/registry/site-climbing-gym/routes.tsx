"use client";

import { useKept } from "../_site/kept";
import { Chips, Hold, type Colour } from "./parts";

type Route = { name: string; colour: Colour; grade: number; wall: string; about: string };
const routes: Route[] = [
  { name: "Bent Ladder", colour: "w", grade: 3, wall: "Slab", about: "Good for a first go, or a last one when you're tired." },
  { name: "Somebody's Uncle", colour: "b", grade: 4, wall: "Corner", about: "Friendly, talks a lot, takes longer than you planned." },
  { name: "Left Foot, Left Foot", colour: "b", grade: 4, wall: "Slab", about: "Your hands are only there for company." },
  { name: "Sideways Crab", colour: "g", grade: 5, wall: "Long wall", about: "Eight metres across and only four up." },
  { name: "Tea First", colour: "g", grade: 5, wall: "Corner", about: "There's a rest in the middle. Take it." },
  { name: "The Argument", colour: "p", grade: 6, wall: "Overhang", about: "Two ways to do the fifth move. Both are wrong." },
  { name: "Cold Hands", colour: "p", grade: 6, wall: "Long wall", about: "Small edges. Better in winter." },
  { name: "Upside Down Cake", colour: "p", grade: 6, wall: "Overhang", about: "Feet above your head for three moves." },
  { name: "No Video", colour: "y", grade: 7, wall: "Overhang", about: "One known ascent, by the person who set it." },
  { name: "Quiet Please", colour: "y", grade: 7, wall: "Slab", about: "Nothing to hold. You stand there and believe." },
];

export function Routes() {
  const [hard, setHard] = useKept("hard", ""),
    [wall, setWall] = useKept("wall", ""),
    [done, setDone] = useKept<string[]>("done", []);
  const shown = routes.filter((r) => (!hard || hard.includes(String(r.grade))) && (!wall || r.wall === wall));
  const tick = (name: string) => setDone((now) => (now.includes(name) ? now.filter((n) => n !== name) : [...now, name]));
  return (
    <section>
      <div className="climb-w climb-pg">
        <h1>On the wall now</h1>
        <p>
          Tick the ones you&apos;ve climbed. The number goes from 3, a ladder with opinions, to 7, which most of us can&apos;t do either.
        </p>
        <div className="climb-tools">
          <Chips
            legend="How hard"
            options={[
              ["", "Every grade"],
              ["34", "3 to 4"],
              ["5", "5"],
              ["67", "6 to 7"],
            ]}
            value={hard}
            onPick={setHard}
          />
          <Chips
            legend="Which wall"
            options={[
              ["", "All walls"],
              ["Slab", "Slab"],
              ["Corner", "Corner"],
              ["Long wall", "Long wall"],
              ["Overhang", "Overhang"],
            ]}
            value={wall}
            onPick={setWall}
          />
          <span className="climb-tally" role="status">
            {done.length ? `${done.length} of ${routes.length} climbed` : `${shown.length} ${shown.length === 1 ? "route" : "routes"}`}
          </span>
        </div>
        <ul className="climb-routes">
          {shown.map((r, i) => (
            <li key={r.name}>
              <svg viewBox="0 0 64 56" aria-hidden="true">
                <Hold x={32} y={28} seed={r.name.length + i} colour={r.colour} big />
              </svg>
              <h3>{r.name}</h3>
              <span className="climb-big">
                <span className="climb-vh">Grade </span>
                {r.grade}
              </span>
              <p>{`${r.wall}. ${r.about}`}</p>
              <button type="button" className="climb-tick" aria-pressed={done.includes(r.name)} onClick={() => tick(r.name)}>
                {done.includes(r.name) ? "Climbed" : "Tick it off"}
                <span className="climb-vh">{`, ${r.name}`}</span>
              </button>
            </li>
          ))}
          {shown.length ? null : <li style={{ display: "block" }}>Nothing at that grade on this wall this week. Try another wall.</li>}
        </ul>
      </div>
    </section>
  );
}
