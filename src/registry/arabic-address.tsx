"use client";

/**
 * Arabic address form. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <ArabicAddressForm onSave={(address) => save(address)} />
 *
 * Always right to left. The fields, their rules, the cities and the phone format come from `countries`,
 * so another country is one more entry. Arabic, Persian and English digits all work; the phone is saved
 * as +9665…. If `onSave` rejects, its message is shown under the form.
 */
import { useId, useRef, useState } from "react";

const css = `
.uv-aadr, .uv-aadr * { box-sizing: border-box; }
.uv-aadr { --_a: var(--uv-accent, #a13d1e); --_bg: var(--uv-surface, #fffaf0); --_ink: var(--uv-ink, #33251a); --_r: var(--uv-radius, 9px); --_line: #a88c66; --_ok: #44703c; container-type: inline-size; color: var(--_ink); font: 15px/1.5 "Geeza Pro", "SF Arabic", "Segoe UI", Tahoma, sans-serif; text-align: start; }
.uv-aadr-in { display: grid; grid-template-columns: minmax(0, 1fr) 262px; gap: 18px; align-items: center; }
.uv-aadr form { padding: 20px 22px 22px; border-radius: calc(var(--_r) + 5px); background: var(--_bg); }
.uv-aadr h2 { margin: 0 0 12px; font-size: 24px; font-weight: 700; line-height: 1.3; }
.uv-aadr fieldset { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 6px; min-width: 0; margin: 0 0 12px; padding: 0; border: 0; }
.uv-aadr fieldset label { position: relative; display: grid; place-items: center; min-height: 44px; border: 1px solid #c9b08a; border-radius: var(--_r); transition: background .15s; }
.uv-aadr fieldset label:has(:checked) { border-color: var(--_ink); background: var(--_ink); color: var(--_bg); }
.uv-aadr fieldset label:has(:focus-visible) { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-aadr fieldset input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.uv-aadr-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 170px), 1fr)); gap: 0 12px; }
.uv-aadr-f > label { display: block; margin-bottom: 3px; font-size: 14px; }
.uv-aadr-f[data-good] > label::after { content: " \\2713"; color: var(--_ok); }
.uv-aadr-f :is(input, select) { width: 100%; height: 44px; margin: 0; padding: 0 12px; border: 1px solid var(--_line); border-radius: var(--_r); background: #fff; color: inherit; font: inherit; }
.uv-aadr-f ::placeholder { color: #7a6550; opacity: 1; }
.uv-aadr :is(input, select, button):focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; }
.uv-aadr-tel { display: flex; }
.uv-aadr-tel b { display: grid; place-items: center; padding: 0 12px; border: 1px solid var(--_line); border-right: 0; border-radius: var(--_r) 0 0 var(--_r); background: #f1e4cb; font-weight: 500; }
.uv-aadr-tel input { flex: 1; min-width: 0; border-radius: 0 var(--_r) var(--_r) 0; }
.uv-aadr-f[data-bad] :is(input, select) { border-color: var(--_a); background: #fff3ec; }
.uv-aadr-f small { display: block; min-height: 22px; color: var(--_a); font-size: 13px; line-height: 20px; }
.uv-aadr button { width: 100%; min-height: 48px; margin: 0; border: 0; border-radius: var(--_r); background: var(--_a); color: var(--uv-on, #fff); font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
.uv-aadr button:hover { filter: brightness(.88); }
.uv-aadr button[aria-busy="true"] { opacity: .75; cursor: progress; }
.uv-aadr-fail { margin: 10px 0 0; color: var(--_a); }
.uv-aadr-box { padding: 46px 18px 26px; border-radius: 6px; background: linear-gradient(#e3c08d 0 0) center / 44px 100% no-repeat #c79a63; box-shadow: 0 16px 30px #5a3c1c40; transform: rotate(-2deg); transition: transform .5s cubic-bezier(.3, 1.5, .5, 1); }
.uv-aadr-box[data-sent] { transform: scale(1.03); }
.uv-aadr-tag { position: relative; display: flex; flex-direction: column; min-height: 226px; padding: 14px 14px 12px; background: #fff; color: #33251a; overflow-wrap: anywhere; }
.uv-aadr-tag p { margin: 0; }
.uv-aadr-tag p:first-child { font-size: 18px; font-weight: 700; line-height: 1.35; }
.uv-aadr-tag p[data-empty] { color: #7a6550; font-weight: 400; }
.uv-aadr-tag > div { display: flex; align-items: end; justify-content: space-between; margin-top: auto; padding-top: 10px; border-top: 2px solid; }
.uv-aadr-tag strong { font-size: 28px; line-height: 1; }
.uv-aadr-tag svg { width: 104px; height: 36px; }
.uv-aadr-tag > span { position: absolute; top: 46%; left: 12px; padding: 2px 12px; border: 3px solid var(--_ok); border-radius: 6px; color: var(--_ok); font-weight: 700; opacity: 0; transform: rotate(-12deg) scale(1.6); transition: transform .35s cubic-bezier(.3, 1.6, .5, 1) .15s, opacity .1s .15s; }
[data-sent] .uv-aadr-tag > span { opacity: 1; transform: rotate(-12deg); }
@container (max-width: 640px) { .uv-aadr-in { grid-template-columns: minmax(0, 1fr); } .uv-aadr-box { width: 262px; max-width: 94%; margin: 6px auto 12px; } }
@container (max-width: 360px) { .uv-aadr form { padding: 16px; } }
@media (prefers-reduced-motion: reduce) { .uv-aadr * { transition: none !important; } }
`;

type Part = "area" | "street" | "code";
type AddressField = { part: Part; label: string; /** what it must look like, once digits are English and letters capital; `hint` says so */ rule?: RegExp; hint?: string; /** written before it on the parcel */ prefix?: string };
export type Country = {
  id: string; name: string; dial: string; cities: string[]; fields: AddressField[];
  /** a whole number without the dial code, an example of it, and how to space it */
  phone: { rule: RegExp; example: string; groups: number[] };
};
/** `phone` is saved with its dial code: +966501234567 */
export type Address = { country: string; name: string; phone: string; city: string } & Record<Part, string>;

export const countries: Country[] = [
  { id: "sa", name: "السعودية", dial: "+966", phone: { rule: /^5\d{8}$/, example: "500000000", groups: [2, 3, 4] }, cities: ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "أبها"], fields: [{ part: "area", label: "الحي" }, { part: "street", label: "الشارع" }, { part: "code", label: "العنوان المختصر", rule: /^[A-Z]{4}\d{4}$/, hint: "أربعة أحرف ثم أربعة أرقام" }] },
  { id: "ae", name: "الإمارات", dial: "+971", phone: { rule: /^5\d{8}$/, example: "500000000", groups: [2, 3, 4] }, cities: ["أبوظبي", "دبي", "الشارقة", "العين", "عجمان", "رأس الخيمة"], fields: [{ part: "area", label: "المنطقة" }, { part: "street", label: "المبنى والشقة" }, { part: "code", label: "رقم مكاني", rule: /^\d{10}$/, hint: "عشرة أرقام" }] },
  { id: "eg", name: "مصر", dial: "+20", phone: { rule: /^1[0125]\d{8}$/, example: "1000000000", groups: [2, 4, 4] }, cities: ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "أسيوط", "أسوان"], fields: [{ part: "area", label: "الحي" }, { part: "street", label: "الشارع والعقار" }, { part: "code", label: "علامة مميزة" }] },
  { id: "kw", name: "الكويت", dial: "+965", phone: { rule: /^[569]\d{7}$/, example: "50000000", groups: [4, 4] }, cities: ["العاصمة", "حولي", "الفروانية", "مبارك الكبير", "الأحمدي", "الجهراء"], fields: [{ part: "area", label: "القطعة", rule: /^\d{1,2}$/, hint: "رقم القطعة فقط", prefix: "قطعة" }, { part: "street", label: "الشارع" }, { part: "code", label: "المنزل", rule: /^\d{1,4}$/, hint: "رقم المنزل فقط", prefix: "منزل" }] },
];

/** Arabic and Persian digits to English ones: their code points end in the digit itself. */
const western = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15));

/** The number without its dial code, a leading 0 or any spacing. */
function national(text: string, { dial }: Country) {
  const code = dial.slice(1), d = western(text).replace(/\D/g, "").replace(/^00/, "");
  return (d.startsWith(code) && d.length > code.length + 6 ? d.slice(code.length) : d).replace(/^0/, "");
}
function spaced(digits: string, { phone }: Country) {
  let from = 0;
  return [...phone.groups.map((n) => digits.slice(from, (from += n))), digits.slice(from)].filter(Boolean).join(" ");
}

/** A barcode drawn from the text, so it changes with every letter. It is not a real one. */
function bars(text: string) {
  let h = 7, x = 0, path = "";
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  while (x < 101) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const width = 1 + ((h >>> 16) % 3);
    path += `M${x} 0h${width}v36h-${width}z`;
    x += width + 1 + ((h >>> 20) % 3);
  }
  return path;
}

const blank = { name: "", phone: "", city: "", area: "", street: "", code: "" };
type Key = keyof typeof blank;

export function ArabicAddressForm({ onSave, start, title = "إلى أين نوصّل الطلب؟", action = "احفظ العنوان", countries: lands = countries }: {
  onSave: (address: Address) => unknown;
  /** what is already known about the customer */
  start?: Partial<Address>;
  title?: string;
  action?: string;
  countries?: Country[];
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [land, setLand] = useState(lands.find((l) => l.id === start?.country) ?? lands[0]);
  const [values, setValues] = useState({ ...blank, ...start, phone: spaced(national(start?.phone ?? "", land), land) });
  const [left, setLeft] = useState<Partial<Record<Key, boolean>>>({}); /* fields to judge: someone has been there */
  const [state, setState] = useState<"" | "busy" | "sent">("");
  const [failed, setFailed] = useState("");

  const clean = (key: Key) => {
    const text = values[key].trim();
    if (key === "phone") return national(text, land);
    return land.fields.find((f) => f.part === key)?.rule ? western(text).toUpperCase() : text;
  };
  const problem = (key: Key) => {
    const value = clean(key), field = land.fields.find((f) => f.part === key);
    if (!value) return "نحتاج هذا الحقل";
    if (key === "name") return /\s/.test(value) ? "" : "اكتب الاسم الأول واسم العائلة";
    if (key === "phone") return land.phone.rule.test(value) ? "" : `مثال: ${spaced(land.phone.example, land)}`;
    return !field?.rule || field.rule.test(value) ? "" : field.hint ?? "الصيغة غير صحيحة";
  };
  const change = (key: Key, value: string) => {
    setValues({ ...values, [key]: value });
    setState("");
    setFailed("");
  };
  function choose(next: Country) {
    const digits = national(values.phone, land);
    setLand(next);
    setValues({ ...blank, name: values.name, phone: next.phone.rule.test(digits) ? spaced(digits, next) : "" });
    setLeft({ name: left.name });
    setState("");
    setFailed("");
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy") return;
    const keys: Key[] = ["name", "phone", "city", ...land.fields.map((f) => f.part)], first = keys.find(problem);
    setLeft(Object.fromEntries(keys.map((k) => [k, true])));
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setState("busy");
    setFailed("");
    try {
      await onSave({ country: land.id, name: clean("name"), phone: land.dial + clean("phone"), city: values.city, area: clean("area"), street: clean("street"), code: clean("code") });
      setState("sent");
    } catch (e) {
      setState("");
      setFailed(e instanceof Error ? e.message : String(e));
    }
  }

  const props = (key: Key) => ({
    id: `${id}-${key}`, name: key, value: values[key], "aria-invalid": Boolean(left[key] && problem(key)), "aria-describedby": `${id}-${key}-say`, disabled: state === "busy",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => change(key, e.target.value), onBlur: () => setLeft({ ...left, [key]: true }),
  });
  const field = (key: Key, label: string, control: React.ReactNode) => {
    const wrong = left[key] ? problem(key) : "";
    return (
      <div key={key} className="uv-aadr-f" data-bad={wrong ? "" : undefined} data-good={problem(key) ? undefined : ""}>
        <label htmlFor={`${id}-${key}`}>{label}</label>
        {control}
        <small id={`${id}-${key}-say`} aria-live="polite">{wrong}</small>
      </div>
    );
  };
  const line = (key: Key, label: string, before = "", after = "") => <p data-empty={values[key].trim() ? undefined : ""}>{values[key].trim() ? `${before} ${values[key]}` : label}{after}</p>;
  const [area, street, code] = (["area", "street", "code"] as const).map((part) => land.fields.find((f) => f.part === part));
  return (
    <div className="uv-aadr" dir="rtl" lang="ar">
      <style href="uv-arabic-address" precedence="medium">{css}</style>
      <div className="uv-aadr-in">
        <form ref={form} noValidate onSubmit={save}>
          <h2>{title}</h2>
          <fieldset aria-label="الدولة" disabled={state === "busy"}>
            {lands.map((l) => <label key={l.id}><input type="radio" name="country" value={l.id} checked={l.id === land.id} onChange={() => choose(l)} />{l.name}</label>)}
          </fieldset>
          {field("name", "الاسم الكامل", <input {...props("name")} autoComplete="name" />)}
          {field("phone", "رقم الجوّال", (
            <div className="uv-aadr-tel" dir="ltr">
              <b>{land.dial}</b>
              <input
                {...props("phone")} type="tel" autoComplete="tel-national" placeholder={spaced(land.phone.example.replace(/0/g, "X"), land)} onBlur={() => { change("phone", spaced(national(values.phone, land), land)); setLeft({ ...left, phone: true }); }}
                /* spaced while typing at the end; an edit in the middle keeps the caret and is spaced on leaving */
                onChange={(e) => change("phone", e.target.selectionStart === e.target.value.length ? spaced(national(e.target.value, land), land) : e.target.value)}
              />
            </div>
          ))}
          <div className="uv-aadr-two">
            {field("city", "المدينة", <select {...props("city")} autoComplete="address-level2"><option value="">اختر المدينة</option>{land.cities.map((c) => <option key={c}>{c}</option>)}</select>)}
            {land.fields.map((f) => field(f.part, f.label, <input {...props(f.part)} autoComplete={f.part === "street" ? "address-line1" : "off"} inputMode={f.rule?.source.startsWith("^\\d") ? "numeric" : undefined} />))}
          </div>
          <button type="submit" aria-busy={state === "busy"}><span aria-live="polite">{state === "busy" ? "نحفظ العنوان…" : state === "sent" ? "حُفظ العنوان" : action}</span></button>
          {failed ? <p className="uv-aadr-fail" role="alert">{failed}</p> : null}
        </form>
        {/* the same answers again, on a parcel */}
        <div className="uv-aadr-box" aria-hidden="true" data-sent={state === "sent" ? "" : undefined}>
          <div className="uv-aadr-tag">
            {line("name", "الاسم")}
            {street ? line("street", street.label) : null}
            {area ? line("area", area.label, area.prefix) : null}
            {line("city", "المدينة", "", `، ${land.name}`)}
            {code ? line("code", code.label, code.prefix) : null}
            <p data-empty={values.phone ? undefined : ""}><bdi dir="ltr">{land.dial} {values.phone || spaced(land.phone.example.replace(/0/g, "X"), land)}</bdi></p>
            <span>تمّ الحفظ</span>
            <div><svg viewBox="0 0 104 36"><path d={bars(land.id + Object.values(values).join())} /></svg><strong>{land.id.toUpperCase()}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* sample data: an invented customer. Replace the pause with your API */
export default function ArabicAddressExample() {
  return (
    <div style={{ maxWidth: 800, padding: 24, borderRadius: 16, background: "#e5d3b3" }}>
      <ArabicAddressForm
        start={{ country: "sa", name: "ليلى المنصوري", phone: "+966501234567", city: "الرياض", area: "النخيل", street: "شارع الورد", code: "RNKA2841" }}
        onSave={async (address) => { await new Promise((r) => setTimeout(r, 500)); if (address.area === "خطأ") throw new Error("تعذّر الحفظ. حاول مرة أخرى."); }}
      />
    </div>
  );
}
