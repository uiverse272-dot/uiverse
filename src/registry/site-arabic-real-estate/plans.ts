export type RoomKind = "live" | "bed" | "small" | "cook" | "bath" | "hall" | "out";
/** Where a door is, how wide, and whether its wall runs across ("h") or down ("v"). */
export type Door = [x: number, y: number, length: number, way: "h" | "v"];
export type Plan = {
  w: number;
  h: number;
  rooms: [name: string, kind: RoomKind, x: number, y: number, w: number, h: number][];
  doors: Door[];
  into: Door;
};

/** Rooms on a grid where one unit is half a metre. Add a plan here and the whole site can draw it. */
export const plans: Record<number, Plan> = {
  1: {
    w: 18,
    h: 13,
    rooms: [
      ["المعيشة", "live", 0, 0, 11, 8],
      ["النوم", "bed", 11, 0, 7, 8],
      ["المطبخ", "cook", 0, 8, 7, 5],
      ["الحمّام", "bath", 7, 8, 5, 5],
      ["الشُرفة", "out", 12, 8, 6, 5],
    ],
    doors: [
      [11, 5, 2, "v"],
      [3, 8, 2, "h"],
      [8.4, 8, 1.7, "h"],
      [13.6, 8, 2.6, "h"],
    ],
    into: [0, 3.4, 2, "v"],
  },
  2: {
    w: 22,
    h: 16,
    rooms: [
      ["المعيشة", "live", 0, 0, 13, 8],
      ["النوم الكبيرة", "bed", 13, 0, 9, 8],
      ["المطبخ", "cook", 0, 8, 7, 8],
      ["الحمّام", "bath", 7, 11, 6, 5],
      ["الممر", "hall", 7, 8, 6, 3],
      ["النوم الصغيرة", "small", 13, 8, 9, 5],
      ["الشُرفة", "out", 13, 13, 9, 3],
    ],
    doors: [
      [13, 5.6, 2, "v"],
      [2.4, 8, 2, "h"],
      [8.6, 8, 2.4, "h"],
      [9, 11, 1.7, "h"],
      [13, 8.7, 1.8, "v"],
      [16, 13, 2.8, "h"],
    ],
    into: [0, 3.2, 2.2, "v"],
  },
  3: {
    w: 26,
    h: 18,
    rooms: [
      ["المعيشة", "live", 0, 0, 14, 8],
      ["النوم الكبيرة", "bed", 14, 0, 12, 8],
      ["الممر", "hall", 6, 8, 10, 3],
      ["المطبخ", "cook", 0, 8, 6, 10],
      ["الحمّام", "bath", 6, 11, 4, 7],
      ["الضيوف", "small", 10, 11, 6, 7],
      ["غرفة الأطفال", "small", 16, 8, 10, 5],
      ["الشُرفة", "out", 16, 13, 10, 5],
    ],
    doors: [
      [14, 5.4, 1.8, "v"],
      [2, 8, 2, "h"],
      [9, 8, 2.6, "h"],
      [7, 11, 1.7, "h"],
      [12, 11, 1.7, "h"],
      [16, 8.6, 1.8, "v"],
      [19.4, 13, 3, "h"],
    ],
    into: [0, 3.2, 2.2, "v"],
  },
};

/** Square metres. */
export const areaOf = (plan: number) => plans[plan].rooms.reduce((sum, [, , , , w, h]) => sum + (w * h) / 4, 0);
