/* cards starting 34 or 37 have 15 digits in groups of 4, 6 and 5, and a four digit code */
export const isAmex = (number: string) => /^3[47]/.test(number);

/** Spaces a card number the way it is printed on the card. */
export function groupNumber(number: string) {
  const n = number.replace(/\s/g, "");
  return (isAmex(n) ? [n.slice(0, 4), n.slice(4, 10), n.slice(10)] : (n.match(/.{1,4}/g) ?? [])).filter(Boolean).join(" ");
}

export type CardDetails = { number: string; name: string; month: number; year: number; cvc: string };

export type Field = "number" | "name" | "expiry" | "cvc";

export const TEXT = {
  number: "Card number",
  name: "Name on card",
  expiry: "Expiry date",
  expiryHint: "MM/YY",
  cvc: "Security code",
  submit: "Add card",
  busy: "Adding…",
  done: "Card added",
  badNumber: "Check the card number. A digit looks wrong or missing.",
  badName: "Enter the name on the card.",
  badExpiry: "Enter a month and year, like 09/29.",
  expired: "This card has expired.",
  badCvc: "Enter the {n} digits.",
};

/** The check digit every card number ends with: it catches a mistyped or swapped digit. */
export function luhn(number: string) {
  const sum = [...number].reverse().reduce((s, c, i) => s + (i % 2 ? [0, 2, 4, 6, 8, 1, 3, 5, 7, 9][+c] : +c), 0);
  return number.length > 12 && sum % 10 === 0;
}

export const slash = (mmyy: string) => (mmyy.length > 2 ? `${mmyy.slice(0, 2)}/${mmyy.slice(2)}` : mmyy);

/* "9" can only be 09, "1/" means 01, and autofill may send four digits for the year */
export function readExpiry(digits: string, typed: string) {
  if (/^([2-9]|1\/)$/.test(typed)) return `0${digits}`;
  return digits.length === 6 && digits.slice(2, 4) === "20" ? digits.slice(0, 2) + digits.slice(4) : digits.slice(0, 4);
}
