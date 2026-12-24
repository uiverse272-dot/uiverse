export type Kind = "مقبلات" | "رئيسي" | "حلو";
/** `green` means no meat. The drawings are in plates.tsx, under the same ids. */
export const dishes = [
  {
    id: "kebab",
    name: "كباب بالكرز",
    kind: "رئيسي",
    price: 9.5,
    green: false,
    about: "كرات لحم صغيرة في صلصة كرز حامض، وصنوبر محمّص فوقها. طبق حلب الذي لا تتفق عليه عائلتان.",
  },
  {
    id: "mutabbal",
    name: "متبّل الباذنجان",
    kind: "مقبلات",
    price: 3.5,
    green: true,
    about: "باذنجان مشوي على النار حتى يسودّ جلده، مع طحينة وثوم وحبّ رمان.",
  },
  {
    id: "fattoush",
    name: "فتّوش",
    kind: "مقبلات",
    price: 3,
    green: true,
    about: "خضار مقطّعة على الطلب وخبز مقلي ودبس رمان. نضع السماق مرتين.",
  },
  {
    id: "maqluba",
    name: "مقلوبة الخميس",
    kind: "رئيسي",
    price: 8,
    green: true,
    about: "أرز وباذنجان وقرنبيط، نقلبها أمامك. إن انهارت فالحلوى علينا.",
  },
  {
    id: "fish",
    name: "سمك صيادية",
    kind: "رئيسي",
    price: 11,
    green: false,
    about: "سمك اليوم على أرز بالبصل المحمّر، ومعه طحينة بالليمون.",
  },
  { id: "awwama", name: "عوّامة بالورد", kind: "حلو", price: 3, green: true, about: "كرات ذهبية تُقلى لحظة تطلبها، وقطر بماء الورد." },
  { id: "lentil", name: "شوربة عدس", kind: "مقبلات", price: 2.5, green: true, about: "عدس أحمر وكمّون وليمونة كاملة. تبدأ بها أمي كل شيء." },
  { id: "kunafa", name: "كنافة بالجبن", kind: "حلو", price: 4, green: true, about: "ساخنة وطويلة الخيط. لا ننصح بالحديث أثناءها." },
] as const satisfies { id: string; name: string; kind: Kind; price: number; green: boolean; about: string }[];
export type DishId = (typeof dishes)[number]["id"];

/** Arabic digits. */
export const ar = (n: number | string) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);
export const dinars = (n: number) => `${ar(n.toFixed(2)).replace(".", "٫")} د.أ`;
