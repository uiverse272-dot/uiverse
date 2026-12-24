/** Dates are "YYYY-MM-DD"; `flex` is how many days either way are fine too. */
export type DateRange = { start: string | null; end: string | null; flex?: number };

/** The words shown; translate them with `text`. */
export const words = {
  start: "Check-in",
  end: "Check-out",
  add: "Add date",
  pickStart: "Choose your check-in",
  pickEnd: "Now choose your check-out",
  nights: (n: number) => (n === 1 ? "1 night" : `${n} nights`),
  minimum: (n: number) => `${n}-night minimum`,
  average: (price: string) => `about ${price} a night`,
  booked: "Booked",
  leaveOnly: "Check-out only",
  tooShort: "Not enough free nights from here",
  outside: "Not open for booking",
  flexible: "How flexible are your dates?",
  exact: "Exact dates",
  flex: (n: number) => `± ${n} ${n === 1 ? "day" : "days"}`,
  previous: "Previous month",
  next: "Next month",
  clear: "Clear dates",
  done: "Done",
  required: "Choose both dates.",
};

export type CalendarProps = {
  /** today's date where the stay is; also the first day that can be picked, unless `min` is set */
  today: string;
  min?: string;
  /** the last day a stay can end; a year after the first by default */
  max?: string;
  /** booked nights */
  unavailable?: string[] | ((day: string) => boolean);
  minNights?: number;
  /** the price of one night, shown under each day and added up */
  price?: (day: string) => number;
  currency?: string;
  /** the language of dates and prices, such as "en-GB" */
  locale?: string;
  /** 0 is Sunday, 1 Monday, 6 Saturday */
  weekStart?: number;
  /** offers these numbers of days either way, such as [1, 3] */
  flexible?: number[];
  text?: Partial<typeof words>;
};

/* inside, a day is a whole number of days since 1970, in UTC */
export const DAY = 864e5;

export const toDay = (iso: string) => Date.parse(iso) / DAY;

export const toIso = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);

export const monthOf = (day: number) => {
  const d = new Date(day * DAY);
  return d.getUTCFullYear() * 12 + d.getUTCMonth();
};

export const firstOf = (month: number) => Date.UTC(Math.floor(month / 12), month % 12) / DAY;

/* fixed to UTC and this calendar, or a locale such as ar-SA would name other months than the grid shows */
export const formatter = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat(locale, { timeZone: "UTC", calendar: "gregory", ...options });
  return (day: number) => f.format(day * DAY);
};

export const shortDate = { weekday: "short", day: "numeric", month: "short" } as const;

export const show = (el: HTMLElement | null) => {
  if (el && !el.matches(":popover-open")) el.showPopover();
};

export const nothing: DateRange = { start: null, end: null };
