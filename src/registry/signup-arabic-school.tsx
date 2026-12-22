"use client";

/**
 * School sign-up, right to left. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SchoolSignup title="…" intro="…" roles={roles} countries={countries} onJoin={(values) => save(values)} />
 *
 * Phone numbers may be typed in Arabic or Latin digits, with or without the leading zero: `onJoin`
 * always gets the same clean number. Errors name the problem and the focus goes to the first one.
 */
import { useId, useRef, useState, type ReactNode } from "react";

const css = `
.uv-sgar { container-type: inline-size; --_a: var(--uv-accent, #1a5fb4); padding: 56px 20px; background: var(--uv-surface, #cfe6f7); color: var(--uv-ink, #10263d); font: 18px/1.7 "Geeza Pro", "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif; }
.uv-sgar, .uv-sgar :where(*) { box-sizing: border-box; }
.uv-sgar :where(*) { margin: 0; padding: 0; }
.uv-sgar :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-sgar :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-sgar :where(button, summary, select) { cursor: pointer; }
.uv-sgar :where(a) { color: inherit; text-decoration: none; }
.uv-sgar :where(ul, ol) { list-style: none; }
.uv-sgar :where(fieldset) { min-width: 0; border: 0; }
.uv-sgar :where(svg) { display: block; flex: none; }
.uv-sgar form { max-width: 640px; margin: 0 auto; }
.uv-sgar h2 { font-size: clamp(32px, 5.6cqi, 48px); font-weight: 700; line-height: 1.4; text-wrap: balance; }
.uv-sgar h2 + p { margin: 4px 0 28px; }
.uv-sgar :is(legend, .uv-sgar-f > label) { display: block; margin-bottom: 8px; font-weight: 700; }
.uv-sgar-roles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.uv-sgar-roles label { position: relative; display: grid; justify-items: center; padding: 16px 8px 12px; border-radius: 20px; background: #fff; font-weight: 700; text-align: center; cursor: pointer; transition: translate .2s cubic-bezier(.3, 1.5, .5, 1), background-color .2s, color .2s; }
.uv-sgar-roles label:hover { translate: 0 -3px; }
.uv-sgar-roles input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.uv-sgar-roles svg { width: 84px; height: 72px; margin-bottom: 8px; }
.uv-sgar-roles label:has(:checked) { translate: 0 -6px; background: var(--_a); color: var(--uv-on, #fff); }
.uv-sgar-f { margin-top: 20px; }
.uv-sgar-f input, .uv-sgar-f select { height: 54px; border: 2px solid transparent; border-radius: 14px; background: #fff; }
.uv-sgar-f input { width: 100%; padding: 0 16px; }
.uv-sgar-f [aria-invalid="true"] { border-color: #b3261e; }
.uv-sgar :is(input, select, button):focus-visible, .uv-sgar label:has(:focus-visible) { outline: 3px solid var(--_a); outline-offset: 2px; }
.uv-sgar-tel { display: flex; gap: 8px; }
.uv-sgar-tel select { flex: none; max-width: 46%; padding: 0 12px; }
.uv-sgar-tel input { flex: 1; min-width: 0; direction: ltr; text-align: start; }
.uv-sgar-err { color: #9a1b14; font-size: 16px; }
.uv-sgar-go { width: 100%; height: 58px; margin-top: 26px; border-radius: 16px; background: var(--uv-ink, #10263d); color: #fff; font-size: 19px; font-weight: 700; transition: background-color .15s; }
.uv-sgar-go:hover { background: var(--_a); }
.uv-sgar-say { min-height: 32px; margin-top: 12px; font-weight: 700; text-align: center; }
@container (max-width: 460px) { .uv-sgar-roles { gap: 8px; } .uv-sgar-roles label { padding-inline: 4px; border-radius: 16px; font-size: 16px; } .uv-sgar-roles svg { width: 64px; height: 56px; } }
@media (prefers-reduced-motion: reduce) { .uv-sgar * { transition: none !important; } }
`;

/** Arabic and Persian digits as Latin ones, and nothing but digits */
export const toDigits = (s: string) => s.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) & 15)).replace(/\D/g, "");

type Country = { name: string; code: string; /** digits after the code, without the zero */ length: number };
export type Joined = { role: string; name: string; phone: string };

export function SchoolSignup({
  title, intro, roles, countries, onJoin,
}: {
  title: string;
  intro: string;
  roles: { name: string; art: ReactNode }[];
  countries: Country[];
  /** resolves to the message to show */
  onJoin: (values: Joined) => string | Promise<string>;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [bad, setBad] = useState<{ name?: string; phone?: string }>({});
  const [said, setSaid] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget), name = String(data.get("name")).trim();
    const country = countries.find((c) => c.code === data.get("code"))!;
    const digits = toDigits(String(data.get("phone"))).replace(/^0/, "");
    const next: typeof bad = {};
    if (!name) next.name = "اكتب اسمك أولًا.";
    if (digits.length !== country.length) next.phone = digits ? `رقم ${country.name} من ${country.length} أرقام بعد الصفر.` : "اكتب رقم هاتفك.";
    setBad(next);
    setSaid("");
    const first = next.name ? "name" : next.phone ? "phone" : "";
    if (first) return (form.current!.elements.namedItem(first) as HTMLElement).focus();
    setSaid(await onJoin({ role: String(data.get("role")), name, phone: country.code + digits }));
  }
  return (
    <section className="uv-sgar" dir="rtl" lang="ar">
      <style href="uv-signup-arabic-school" precedence="medium">{css}</style>
      <form ref={form} noValidate onSubmit={submit}>
        <h2>{title}</h2>
        <p>{intro}</p>
        <fieldset>
          <legend>من أنت؟</legend>
          <div className="uv-sgar-roles">{roles.map((r, i) => <label key={r.name}><input type="radio" name="role" value={r.name} defaultChecked={i === 0} />{r.art}{r.name}</label>)}</div>
        </fieldset>
        <div className="uv-sgar-f">
          <label htmlFor={`${id}-n`}>الاسم</label>
          <input id={`${id}-n`} name="name" autoComplete="name" aria-invalid={!!bad.name} aria-describedby={`${id}-nb`} />
          <p className="uv-sgar-err" id={`${id}-nb`}>{bad.name}</p>
        </div>
        <div className="uv-sgar-f">
          <label htmlFor={`${id}-p`}>رقم الهاتف</label>
          <div className="uv-sgar-tel">
            <select name="code" aria-label="الدولة">{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select>
            <input id={`${id}-p`} name="phone" type="tel" autoComplete="tel-national" aria-invalid={!!bad.phone} aria-describedby={`${id}-pb`} />
          </div>
          <p className="uv-sgar-err" id={`${id}-pb`}>{bad.phone}</p>
        </div>
        <button className="uv-sgar-go">أنشئ الحساب</button>
        <p className="uv-sgar-say" role="status">{said}</p>
      </form>
    </section>
  );
}

const Art = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 84 72" aria-hidden="true">{children}</svg>;

export default function SchoolSignupExample() {
  return (
    <SchoolSignup
      title="ابدأ الفصل الدراسي معنا" intro="حساب واحد للحصص والواجبات والرسائل بين البيت والمدرسة."
      roles={[
        { name: "طالب", art: <Art><path d="M22 72V34c0-14 8-22 20-22s20 8 20 22v38z" fill="#e4572e" /><path d="M30 22c0-10 24-10 24 0v4H30z" fill="none" stroke="#a8361a" strokeWidth="4" /><path d="M28 46h28v18H28z" fill="#f7b538" /><path d="M28 52h28" stroke="#a8361a" strokeWidth="3" /></Art> },
        { name: "ولي أمر", art: <Art><path d="M10 34L42 8l32 26v38H10z" fill="#f7b538" /><path d="M4 36L42 6l38 30" fill="none" stroke="#a8361a" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /><path d="M42 62c-22-14-12-26-4-24 2 0 4 2 4 4 0-2 2-4 4-4 8-2 18 10-4 24z" fill="#e4572e" /></Art> },
        { name: "معلّم", art: <Art><path d="M6 10h72v44H6z" fill="#1f6b4a" /><path d="M6 10h72v44H6z" fill="none" stroke="#a8682f" strokeWidth="5" /><path d="M18 40l10-18 10 18m-16-6h12M50 24h16M50 33h16M50 42h10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M20 72l6-16M64 72l-6-16" stroke="#a8682f" strokeWidth="5" /></Art> },
      ]}
      countries={[{ name: "مصر", code: "+20", length: 10 }, { name: "السعودية", code: "+966", length: 9 }, { name: "الإمارات", code: "+971", length: 9 }, { name: "الأردن", code: "+962", length: 9 }]}
      onJoin={({ name }) => `أهلًا بك يا ${name}، وصلتك رسالة بالخطوة التالية.`}
    />
  );
}
