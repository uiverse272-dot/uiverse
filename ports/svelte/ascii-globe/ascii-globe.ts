export const SHADE = ".,-~:;=!*#$@";

export const LIGHT = [-0.552, 0.451, 0.702];

export const islands = (lat: number, lon: number) =>
  Math.sin(lon * 3 + Math.sin(lat * 2.4) * 1.6) * Math.cos(lat * 2.2 - 0.4) + Math.sin(lon * 5.2 - lat * 1.7) * 0.45 > 0.42;
