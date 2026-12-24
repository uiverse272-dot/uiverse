import type { CSSProperties } from "react";

const O = "#ff6b4a",
  D = "#0b3a48",
  G = "#b9c7c4";
const junk = {
  trolley: (
    <>
      <path d="M0 0h16l14 52h70l14-40H22M34 66h66" fill="none" stroke={G} strokeWidth="7" />
      <path d="M40 14v36M58 14v36M76 14v36M94 14l-4 36M26 32h82" stroke={G} strokeWidth="4" />
      <circle cx="44" cy="78" r="9" fill={D} />
      <circle cx="92" cy="78" r="9" fill={D} />
    </>
  ),
  tyre: (
    <>
      <circle cx="40" cy="40" r="40" fill="#17262b" />
      <circle cx="40" cy="40" r="19" fill="#4b656b" />
      <circle cx="40" cy="40" r="31" fill="none" stroke="#4b656b" strokeWidth="4" strokeDasharray="8 7" />
    </>
  ),
  bottle: (
    <>
      <path d="M12 0h16v14q12 8 12 24v54H0V38q0-16 12-24z" fill="#8fe0c0" />
      <path d="M0 48h40v24H0z" fill={O} />
    </>
  ),
  boot: (
    <>
      <path d="M0 0h42v52q36 4 40 30H0z" fill={O} />
      <path d="M0 74h82v12H0z" fill={D} />
    </>
  ),
  bag: (
    <>
      <path d="M14 0l10 20L36 0l8 22q26 14 22 50H0Q-4 34 18 22z" fill="#fff" />
      <path d="M14 44h36" stroke={O} strokeWidth="7" />
    </>
  ),
  can: (
    <>
      <path d="M0 6q20-12 40 0v52q-20 12-40 0z" fill={O} />
      <path d="M0 24h40v16H0z" fill="#fff" />
    </>
  ),
  bike: (
    <g fill="none" stroke="#e9d66b" strokeWidth="7">
      <circle cx="34" cy="60" r="31" />
      <circle cx="134" cy="60" r="31" />
      <path d="M34 60l30-46h48l22 46M64 14l22 46h-52M86 60l26-46M52 4h24M112 14V0h16" />
    </g>
  ),
  cone: (
    <>
      <path d="M28 0h16l20 74H8z" fill={O} />
      <path d="M21 26h30l5 18H16z" fill="#fff" />
      <path d="M0 74h72v11H0z" fill={O} />
    </>
  ),
};

/** What's in the water, in the order it comes out. */
const thrown: { what: keyof typeof junk; x: number; y: number; turn: number }[] = [
  { what: "trolley", x: 180, y: 380, turn: -14 },
  { what: "tyre", x: 420, y: 440, turn: 0 },
  { what: "bottle", x: 330, y: 250, turn: 38 },
  { what: "bike", x: 640, y: 420, turn: 8 },
  { what: "bag", x: 540, y: 230, turn: 10 },
  { what: "can", x: 830, y: 300, turn: -30 },
  { what: "boot", x: 930, y: 450, turn: 12 },
  { what: "trolley", x: 1090, y: 390, turn: 170 },
  { what: "cone", x: 1250, y: 250, turn: -40 },
  { what: "bottle", x: 1010, y: 220, turn: -60 },
  { what: "tyre", x: 1290, y: 440, turn: 0 },
  { what: "bag", x: 90, y: 230, turn: -12 },
  { what: "can", x: 720, y: 215, turn: 60 },
  { what: "cone", x: 60, y: 440, turn: 24 },
];

const fish = [
  { colour: "#ff9f68", size: 1, y: 260 },
  { colour: "#ffd45c", size: 0.8, y: 340 },
  { colour: "#fff", size: 0.7, y: 300 },
  { colour: "#ff6b4a", size: 1.2, y: 400 },
  { colour: "#d9f24f", size: 0.9, y: 460 },
  { colour: "#ff9f68", size: 0.65, y: 230 },
];

/** The river as clean as `given` makes it, from 0 to 100. */
export function River({ given }: { given: number }) {
  const out = Math.round((given / 100) * thrown.length);
  return (
    <svg
      className="ebb-river"
      viewBox="0 0 1440 560"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="The river, with rubbish in it">
      <path fill="#dff0e6" d="M0 0h1440v170H0z" />
      <circle cx="1210" cy="70" r="42" fill="#ffd45c" />
      <path d="M0 130q240-70 480-20t480-20 480 10v80H0z" fill="#7dbb6b" />
      <path d="M130 118V60M250 100V34M880 110V40M1010 104V60" stroke="#6b4a2c" strokeWidth="10" />
      <g fill="#3f8f57">
        <circle cx="130" cy="54" r="34" />
        <circle cx="250" cy="32" r="42" />
        <circle cx="880" cy="36" r="40" />
        <circle cx="1010" cy="56" r="30" />
      </g>
      <path d="M0 170q60-16 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v400H0z" fill="#3fb0b5" />
      <path className="ebb-tint" d="M0 170h1440v390H0z" fill="#5b5a34" style={{ opacity: 0.62 * (1 - given / 100) }} />
      <path d="M0 520q180-40 360-10t360 0 360 0 360 0v60H0z" fill="#d6b679" />
      <g stroke="#3f8f57" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M240 530q-20-50 4-90M262 530q24-40 4-76M860 526q-20-60 6-100M880 526q26-40 8-84M1180 528q-20-40 2-80" />
      </g>
      {fish.map((f, i) => (
        <g key={i} className={given > 12 + i * 14 ? "ebb-f ebb-in" : "ebb-f"} transform={`translate(0 ${f.y})`}>
          <g style={{ "--t": `${18 / f.size}s`, "--d": `-${f.size * 9}s` } as CSSProperties}>
            <path d="M0 0q34-30 78 0l24-18v36L78 0q-44 30-78 0z" transform={`scale(${-f.size} ${f.size})`} fill={f.colour} />
            <circle cx={-18 * f.size} cy={-4 * f.size} r={3.4 * f.size} fill={D} />
          </g>
        </g>
      ))}
      {thrown.map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.turn})`}>
          <g className={i < out ? "ebb-j ebb-gone" : "ebb-j"}>{junk[t.what]}</g>
        </g>
      ))}
    </svg>
  );
}
