/** A visit takes `minutes`, costs `price` euros, or `insured` of that with insurance. */
export const care = [
  { name: "Check-up", about: "We look, count and take pictures if we need them.", minutes: 20, price: 45, insured: 0.2 },
  { name: "Clean and polish", about: "Tea, coffee and the last six months, gone.", minutes: 30, price: 60, insured: 0.3 },
  { name: "Filling", about: "White, matched to your tooth, done the same day.", minutes: 40, price: 95, insured: 0.35 },
  { name: "Crown", about: "Scanned, not moulded. No pink goo.", minutes: 90, price: 520, insured: 0.5 },
  { name: "Wisdom tooth out", about: "Numb first, slow second, ice cream third.", minutes: 45, price: 180, insured: 0.4 },
  { name: "Night guard", about: "For people who chew on their worries.", minutes: 25, price: 140, insured: 0.6 },
];

/** What a visitor has told the booking form so far. */
export type Booking = { need: string; day: string; name: string; phone: string };
export const booking: Booking = { need: "Check-up", day: "", name: "", phone: "" };
