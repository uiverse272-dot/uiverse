export type Place = {
  name: string;
  /** IANA name, such as "Africa/Cairo" */
  zone: string;
  /** working hours on their own clock, 0 to 24; 22 to 6 is a night shift */
  from?: number;
  to?: number;
};

export const SLOTS = 48;

export const words = {
  title: "Find overlap",
  now: "Now",
  slider: "Time of day",
  working: "Working",
  away: "Away",
  count: (n: number, all: number) => `${n} / ${all} working`,
  /** `times` is empty when the team shares no time that day */
  shared: (times: string[]) => (times.length ? `Everyone works ${times.join(" and ")} UTC` : "No time when everyone works"),
};

export const instant = (day: string, slot: number) => new Date(Date.parse(`${day}T00:00:00Z`) + slot * 18e5);

export const utc = (slot: number) => `${String(slot >> 1).padStart(2, "0")}:${slot % 2 ? "30" : "00"}`;

export const works = (hour: number, { from = 9, to = 18 }: Place) => (from <= to ? hour >= from && hour < to : hour >= from || hour < to);

export const hourIn = (zone: string) => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" });
  return (at: Date) => Number(f.format(at));
};
