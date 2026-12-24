import type { ReactNode } from "react";

/** A room, drawn: its wall, its bedcover, what's outside the window and what else is in it. */
const bed = (wall: string, cover: string, view: ReactNode, extra: ReactNode) => (
  <svg viewBox="0 0 720 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path fill={wall} d="M0 0h720v440H0z" />
    <path d="M0 350h720v90H0z" fill="#a4552f" />
    {view}
    <path d="M390 230q0-40 40-40h220q40 0 40 40v90H390z" fill="#5c6430" />
    <path d="M380 290h320v90H380z" fill={cover} />
    <rect x="400" y="256" width="110" height="46" rx="18" fill="#fbf4e4" />
    <path d="M392 380v26M688 380v26" stroke="#23210f" strokeWidth="10" />
    {extra}
  </svg>
);
const sea = (
  <>
    <path d="M50 50h260v230H50z" fill="#a9d3cf" />
    <circle cx="230" cy="110" r="30" fill="#ffd24a" />
    <path d="M50 180h260v100H50z" fill="#2f7f8c" />
    <path d="M70 210q14-9 28 0t28 0M180 240q14-9 28 0t28 0" stroke="#fbf4e4" strokeWidth="5" fill="none" />
    <path d="M130 180l24-50 24 50z" fill="#fbf4e4" />
    <path d="M50 50h260v230H50zM180 50v230" fill="none" stroke="#fbf4e4" strokeWidth="12" />
  </>
);
const lemons = (
  <>
    <path d="M50 50h260v230H50z" fill="#cfe3a4" />
    <path d="M120 280V170M240 280v-90" stroke="#6b4022" strokeWidth="12" />
    <circle cx="120" cy="140" r="54" fill="#5c6430" />
    <circle cx="240" cy="165" r="44" fill="#74803a" />
    <g fill="#ffd24a">
      <circle cx="100" cy="130" r="10" />
      <circle cx="138" cy="160" r="10" />
      <circle cx="130" cy="112" r="10" />
      <circle cx="228" cy="150" r="9" />
      <circle cx="256" cy="180" r="9" />
    </g>
    <path d="M50 50h260v230H50zM180 50v230" fill="none" stroke="#fbf4e4" strokeWidth="12" />
  </>
);
const lamp = (
  <>
    <path d="M350 0v90" stroke="#23210f" strokeWidth="4" />
    <path d="M310 130q0-46 40-46t40 46z" fill="#d8371f" />
  </>
);
const bath = (
  <>
    <path d="M80 320h230q0 60-40 60H120q-40 0-40-60z" fill="#fbf4e4" />
    <circle cx="130" cy="312" r="14" fill="#fff" />
    <circle cx="160" cy="306" r="18" fill="#fff" />
    <circle cx="196" cy="312" r="13" fill="#fff" />
  </>
);

export const rooms = [
  {
    id: "lemon",
    name: "The Lemon",
    price: 95,
    about: "Garden side, one big bed, a desk nobody has ever worked at. Open the window and pick your own for the water.",
    art: bed("#f4bfc0", "#ffd24a", lemons, lamp),
  },
  {
    id: "sea",
    name: "The Sea",
    price: 140,
    about: "The balcony holds two chairs and one argument about who gets the sun. Waves all night, free of charge.",
    art: bed("#e9d9b4", "#d8371f", sea, lamp),
  },
  {
    id: "top",
    name: "The Captain",
    price: 210,
    about: "Top corner, windows on two sides and a bath with a view of ships. It was built for the owner's mother.",
    art: bed(
      "#7fa8a4",
      "#f4bfc0",
      sea,
      <>
        {lamp}
        {bath}
      </>,
    ),
  },
];
