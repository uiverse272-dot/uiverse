export type Review = { stars: number; title: string; text: string; name: string; date: string; reply?: string };

export const showDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
