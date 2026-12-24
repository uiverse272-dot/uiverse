"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ink, lamp, person } from "./art";

type Lift = { width: number; height: number; carries: string; load: string; speed: string; about: string };
const lifts: Record<string, Lift> = {
  "The Regular": {
    width: 150,
    height: 210,
    carries: "8 people",
    load: "630 kg",
    speed: "1.6 m a second",
    about: "For offices, flats and schools. The one we fit most, and the one our engineers could repair asleep.",
  },
  "The Mule": {
    width: 230,
    height: 220,
    carries: "33 people or one van",
    load: "2,500 kg",
    speed: "0.6 m a second",
    about: "For hospitals, markets and theatres. Doors on both sides, a floor you can hose down and no mirror to break.",
  },
  "The Cupboard": {
    width: 96,
    height: 200,
    carries: "2 people",
    load: "250 kg",
    speed: "0.3 m a second",
    about: "For homes. It needs no pit and no machine room, plugs into a normal socket and takes four days to fit.",
  },
  "The Lantern": {
    width: 170,
    height: 236,
    carries: "13 people",
    load: "1,000 kg",
    speed: "2.5 m a second",
    about: "Glass on three sides for places with a view. The motor is quiet enough to hear someone say wow.",
  },
};
const names = Object.keys(lifts);

export function Lifts() {
  const [name, setName] = useState(names[0]),
    id = useId(),
    tabs = useRef<HTMLDivElement>(null);
  const lift = lifts[name];
  const move = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (names.indexOf(name) + step + names.length) % names.length;
    setName(names[next]);
    (tabs.current?.children[next] as HTMLElement | undefined)?.focus();
  };
  return (
    <section>
      <div className="lift-head">
        <h1>Four lifts, built well</h1>
        <p className="lift-lead">We dropped the other nineteen models in 2009. Fewer parts on the shelf means your repair happens today.</p>
      </div>
      <div className="lift-pick">
        <div ref={tabs} className="lift-tabs" role="tablist" aria-label="Lifts" aria-orientation="vertical" onKeyDown={move}>
          {names.map((n, i) => (
            <button
              key={n}
              type="button"
              role="tab"
              id={`${id}-${i}`}
              aria-controls={id}
              aria-selected={n === name}
              tabIndex={n === name ? 0 : -1}
              onClick={() => setName(n)}>
              {n}
            </button>
          ))}
        </div>
        <div id={id} className="lift-model" role="tabpanel" tabIndex={0} aria-labelledby={`${id}-${names.indexOf(name)}`}>
          <Drawing name={name} {...lift} />
          <div>
            <h2>{name}</h2>
            <p style={{ marginTop: 12 }}>{lift.about}</p>
            <dl>
              <dt>Carries</dt>
              <dd>{lift.carries}</dd>
              <dt>Load</dt>
              <dd>{lift.load}</dd>
              <dt>Speed</dt>
              <dd>{lift.speed}</dd>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One drawing for every model: only the measurements change, so it grows from one into the next. */
function Drawing({ name, width: w, height: h }: Lift & { name: string }) {
  const x = 150 - w / 2,
    y = 290 - h;
  return (
    <svg viewBox="0 0 300 330" role="img" aria-label={`Drawing of ${name}`}>
      <path d={`M150 0V${y}`} stroke={ink} strokeWidth="4" />
      <rect x={x} y={y} width={w} height={h} fill={name === "The Lantern" ? "#bfe0e2" : "#b4bcb2"} stroke={ink} strokeWidth="5" />
      <path d={`M150 ${y + 26}V287M${x + 14} 287V${y + 26}H${x + w - 14}V287`} fill="none" stroke={ink} strokeWidth="3" />
      <rect x="138" y={y + 9} width="24" height="10" fill={lamp} />
      <g transform="translate(138 174) scale(1.26)">{person(0, lamp)}</g>
      <path d={`M${x} 306h${w}M${x} 300v12M${x + w} 300v12`} stroke={ink} strokeWidth="2" />
      <text x="150" y="326" textAnchor="middle" fontSize="14">
        {(w * 0.0074).toFixed(1)} m wide
      </text>
    </svg>
  );
}
