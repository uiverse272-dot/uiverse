export const ar = (n: number) => n.toLocaleString("ar-EG", { maximumFractionDigits: 1 });
export const pounds = (n: number) => `${ar(Math.round(n))} جنيه`;

/** `beds` picks the plan in plans.ts. */
export const flats = [
  { id: "a1", name: "شقة ١ أ", beds: 1, floor: 2, sea: false, price: 2750000 },
  { id: "a5", name: "شقة ٥ أ", beds: 1, floor: 5, sea: true, price: 3300000 },
  { id: "a8", name: "شقة ٨ أ", beds: 1, floor: 8, sea: true, price: 3650000 },
  { id: "b1", name: "شقة ١ ب", beds: 2, floor: 1, sea: false, price: 3900000 },
  { id: "b4", name: "شقة ٤ ب", beds: 2, floor: 4, sea: false, price: 4350000 },
  { id: "b7", name: "شقة ٧ ب", beds: 2, floor: 7, sea: true, price: 5200000 },
  { id: "c3", name: "شقة ٣ ج", beds: 3, floor: 3, sea: false, price: 6100000 },
  { id: "c6", name: "شقة ٦ ج", beds: 3, floor: 6, sea: true, price: 7400000 },
];

/** In words, by number. */
export const bedrooms = ["", "غرفة نوم واحدة", "غرفتا نوم", "ثلاث غرف نوم"];
export const floors = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن"];
