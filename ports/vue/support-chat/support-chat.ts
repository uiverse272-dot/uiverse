export type Draft = { key: number; text: string; file?: File; error?: string };

export const reason = (e: unknown) => (e instanceof Error && e.message) || "Something went wrong.";

export const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);

export const cross = "M6 6l12 12M18 6 6 18",
  arrow = "M5 12h13M13 6l6 6-6 6",
  back = "M15 6l-6 6 6 6",
  down = "M6 9l6 6 6-6",
  page = "M7 3h7l4 4v14H7zM14 3v4h4",
  clip = "M20 11.5l-7.8 7.8a5 5 0 0 1-7-7l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4",
  bubble = "M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.1A8 8 0 1 1 20 12zM8.5 11h.01M12 11h.01M15.5 11h.01";

export const wave = "c32 0 32-10 63-10s32 10 64 10 31-10 63-10 32 10 63 10 32-10 64-10 31 10 63 10";

export const inks = ["#a14d3a", "#2f6f5e", "#6b5a8e", "#12324f", "#7a4b2a"];

export const moods = [
  ["Awful", "M8.5 16.5c2-2.5 5-2.5 7 0"],
  ["Poor", "M9 15.8c1.8-1 4.2-1 6 0"],
  ["OK", "M9 15.5h6"],
  ["Good", "M9 14.8c1.8 1.2 4.2 1.2 6 0"],
  ["Great", "M8 14c2 3.5 6 3.5 8 0"],
];
