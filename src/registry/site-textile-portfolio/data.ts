type Colours = [string, string, string];
export type Work = {
  id: string;
  name: string;
  /** Three colours each, the first is the ground. The third is also the wall behind the cloth. */
  ways: Colours[];
  /** How big one repeat is on the home page, in pixels. */
  size: number;
  /** One 120 by 120 square, as SVG. Whatever leaves one side has to come back in on the other. */
  draw: (...colours: Colours) => string;
  job: string;
  text: string[];
  cloth: string;
  made: "Coat" | "Chair";
  year: number;
  town: string;
};

export const works: Work[] = [
  {
    id: "heron",
    year: 2018,
    town: "Leiden",
    ...{
      name: "The Heron",
      ways: [
        ["#f2b8a2", "#1d3b5c", "#e2502c"],
        ["#cfe0d2", "#23483a", "#f0a52c"],
        ["#22222a", "#e9dcc3", "#e2502c"],
      ],
      size: 190,
      draw: (a, b, c) =>
        `<path fill="${a}" d="M0 0h120v120H0z"/><path d="M20 112V66q0-26 22-26 10 0 12-12-14-2-12-12 14-8 22 4l24 4-22 4q-2 26-16 38-14 12-14 46h-4V76q-6 4-8 14v22z" fill="${b}"/><path d="M76 20l24 4-22 4z" fill="${c}"/><path d="M80 60q20-20 40 0-20 20-40 0zM80 100q20-20 40 0-20 20-40 0zM100 80q20-20 40 0-20 20-40 0zM-20 80q20-20 40 0-20 20-40 0z" fill="${c}"/>`,
      job: "Raincoats for a birdwatching club",
      text: [
        "The club wanted to be seen by each other and ignored by birds. A heron manages both, standing perfectly still in plain sight.",
        "The repeat turns so that the birds line up along a sleeve, which took eleven paper coats to work out.",
      ],
      cloth: "Waxed cotton",
      made: "Coat",
    },
  },
  {
    id: "tram",
    year: 2019,
    town: "Tilburg",
    ...{
      name: "Tramlines",
      ways: [
        ["#f4c430", "#141414", "#fff7e0"],
        ["#c7d6ea", "#b3261e", "#fff"],
        ["#2d5a45", "#f3d9e2", "#f4c430"],
      ],
      size: 150,
      draw: (a, b, c) =>
        `<path fill="${a}" d="M0 0h120v120H0z"/><g fill="none" stroke-width="7"><path stroke="${b}" d="M0 20h40q20 0 20 20v40q0 20 20 20h40M0 34h36q10 0 10 10v40q0 30 30 30h44M20-6v0"/><path stroke="${c}" d="M100-4v44q0 20-20 20M100 124V84"/></g><circle cx="100" cy="62" r="9" fill="${b}"/><circle cx="20" cy="78" r="9" fill="${c}"/>`,
      job: "Seats for the number 9",
      text: [
        "Seat cloth has one job, which is to hide thirty years of sandwiches. This one does it with a map of the line it rides on.",
        "Every stop is a dot. If you know the city you can find where you're sitting.",
      ],
      cloth: "Wool moquette",
      made: "Chair",
    },
  },
  {
    id: "fruit",
    year: 2020,
    town: "Ghent",
    ...{
      name: "Market Day",
      ways: [
        ["#1f6d63", "#ff7d4d", "#ffd98a"],
        ["#f7e3c4", "#c22f4b", "#2f6d43"],
        ["#ffb7c5", "#5b1d4f", "#ff5a36"],
      ],
      size: 210,
      draw: (a, b, c) =>
        `<path fill="${a}" d="M0 0h120v120H0z"/><circle cx="32" cy="34" r="23" fill="${b}"/><path d="M32 12q10-12 24-8-4 14-24 8z" fill="${c}"/><path d="M92 62c22 0 22 50 0 50s-22-50 0-50z" fill="${c}"/><path d="M92 62q-2-12 8-16" stroke="${b}" stroke-width="5" fill="none"/><path d="M70 18a24 24 0 0 0 44 0z" fill="${b}"/><path d="M76 18a18 18 0 0 0 32 0z" fill="${c}"/><path d="M10 84q22-20 44 0-22 26-44 0z" fill="${c}"/><circle cx="32" cy="86" r="6" fill="${b}"/>`,
      job: "Aprons for forty stallholders",
      text: [
        "Forty people, forty opinions. In the end each of them chose one fruit and I made them sit next to each other.",
        "The cherry seller asked for bigger cherries. There are no cherries. We're still friends.",
      ],
      cloth: "Printed linen",
      made: "Coat",
    },
  },
  {
    id: "tent",
    year: 2021,
    town: "Porto",
    ...{
      name: "Big Top",
      ways: [
        ["#fbe9d0", "#d4281f", "#1b2a5a"],
        ["#17171c", "#f2c230", "#e85d9a"],
        ["#bfe3ea", "#ff6b2c", "#16324a"],
      ],
      size: 170,
      draw: (a, b, c) =>
        `<path fill="${a}" d="M0 0h120v120H0z"/><path d="M0 0l30 60L60 0zM60 0l30 60 30-60zM0 120l30-60 30 60zM60 120l30-60 30 60z" fill="${b}"/><circle cx="60" cy="60" r="14" fill="${c}"/><circle cx="0" cy="60" r="14" fill="${c}"/><circle cx="120" cy="60" r="14" fill="${c}"/>`,
      job: "A curtain for a small circus",
      text: [
        "It had to fold into one van, look enormous and survive a goat. Triangles read from the back row, and red hides rust from the poles.",
        "The goat ate the first sample. The second one she left alone.",
      ],
      cloth: "Heavy canvas",
      made: "Chair",
    },
  },
  {
    id: "wave",
    year: 2022,
    town: "Leeds",
    ...{
      name: "Low Tide",
      ways: [
        ["#e6e0f2", "#4a3fb5", "#ff9d7a"],
        ["#0f3d4c", "#8fd6cf", "#f6e7b0"],
        ["#f2ecd9", "#a35a2a", "#3f6f7f"],
      ],
      size: 160,
      draw: (a, b, c) =>
        `<path fill="${a}" d="M0 0h120v120H0z"/><g fill="none" stroke="${b}" stroke-width="9"><path d="M-10 20q20-30 40 0t40 0 40 0 40 0M-10 60q20-30 40 0t40 0 40 0 40 0M-10 100q20-30 40 0t40 0 40 0 40 0"/></g><g fill="${c}"><circle cx="30" cy="42" r="8"/><circle cx="110" cy="42" r="8"/><circle cx="70" cy="82" r="8"/><circle cx="-10" cy="82" r="8"/><circle cx="70" cy="2" r="8"/><circle cx="70" cy="122" r="8"/></g>`,
      job: "Curtains for a night ferry",
      text: [
        "Passengers feel less seasick when they can see a horizon. At night there isn't one, so I wove it into the curtains.",
        "The lines are exactly level when the ship is.",
      ],
      cloth: "Woven wool",
      made: "Chair",
    },
  },
];

/** A cloth as a CSS background image. */
export const tile = (work: Work, way = 0) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="240" height="240">${work.draw(...work.ways[way])}</svg>`)}")`;
