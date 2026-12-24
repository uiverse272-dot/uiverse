export type Part = "area" | "street" | "code";

export type AddressField = {
  part: Part;
  label: string;
  /** what it must look like, once digits are English and letters capital; `hint` says so */ rule?: RegExp;
  hint?: string;
  /** written before it on the parcel */ prefix?: string;
};

export type Country = {
  id: string;
  name: string;
  dial: string;
  cities: string[];
  fields: AddressField[];
  /** a whole number without the dial code, an example of it, and how to space it */
  phone: { rule: RegExp; example: string; groups: number[] };
};

/** `phone` is saved with its dial code: +966501234567 */
export type Address = { country: string; name: string; phone: string; city: string } & Record<Part, string>;

export const countries: Country[] = [
  {
    id: "sa",
    name: "السعودية",
    dial: "+966",
    phone: { rule: /^5\d{8}$/, example: "500000000", groups: [2, 3, 4] },
    cities: ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "أبها"],
    fields: [
      { part: "area", label: "الحي" },
      { part: "street", label: "الشارع" },
      { part: "code", label: "العنوان المختصر", rule: /^[A-Z]{4}\d{4}$/, hint: "أربعة أحرف ثم أربعة أرقام" },
    ],
  },
  {
    id: "ae",
    name: "الإمارات",
    dial: "+971",
    phone: { rule: /^5\d{8}$/, example: "500000000", groups: [2, 3, 4] },
    cities: ["أبوظبي", "دبي", "الشارقة", "العين", "عجمان", "رأس الخيمة"],
    fields: [
      { part: "area", label: "المنطقة" },
      { part: "street", label: "المبنى والشقة" },
      { part: "code", label: "رقم مكاني", rule: /^\d{10}$/, hint: "عشرة أرقام" },
    ],
  },
  {
    id: "eg",
    name: "مصر",
    dial: "+20",
    phone: { rule: /^1[0125]\d{8}$/, example: "1000000000", groups: [2, 4, 4] },
    cities: ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "أسيوط", "أسوان"],
    fields: [
      { part: "area", label: "الحي" },
      { part: "street", label: "الشارع والعقار" },
      { part: "code", label: "علامة مميزة" },
    ],
  },
  {
    id: "kw",
    name: "الكويت",
    dial: "+965",
    phone: { rule: /^[569]\d{7}$/, example: "50000000", groups: [4, 4] },
    cities: ["العاصمة", "حولي", "الفروانية", "مبارك الكبير", "الأحمدي", "الجهراء"],
    fields: [
      { part: "area", label: "القطعة", rule: /^\d{1,2}$/, hint: "رقم القطعة فقط", prefix: "قطعة" },
      { part: "street", label: "الشارع" },
      { part: "code", label: "المنزل", rule: /^\d{1,4}$/, hint: "رقم المنزل فقط", prefix: "منزل" },
    ],
  },
];

/** Arabic and Persian digits to English ones: their code points end in the digit itself. */
export const western = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));

/** The number without its dial code, a leading 0 or any spacing. */
export function national(text: string, { dial }: Country) {
  const code = dial.slice(1),
    d = western(text).replace(/\D/g, "").replace(/^00/, "");
  return (d.startsWith(code) && d.length > code.length + 6 ? d.slice(code.length) : d).replace(/^0/, "");
}

export function spaced(digits: string, { phone }: Country) {
  let from = 0;
  return [...phone.groups.map((n) => digits.slice(from, (from += n))), digits.slice(from)].filter(Boolean).join(" ");
}

/** A barcode drawn from the text, so it changes with every letter. It is not a real one. */
export function bars(text: string) {
  let h = 7,
    x = 0,
    path = "";
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  while (x < 101) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const width = 1 + ((h >>> 16) % 3);
    path += `M${x} 0h${width}v36h-${width}z`;
    x += width + 1 + ((h >>> 20) % 3);
  }
  return path;
}

export const blank = { name: "", phone: "", city: "", area: "", street: "", code: "" };

export type Key = keyof typeof blank;
