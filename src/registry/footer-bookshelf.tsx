"use client";

/**
 * Bookshelf footer, right to left. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <BookshelfFooter name="دار الورّاق" shelves={[{ title: "اقرأ", books: [{ label: "كتب جديدة", href: "/new" }] }]} />
 *
 * Every link is a book. Spines take their colour, height and width from their place on the shelf,
 * so any list of links makes a believable shelf. Hovering or focusing one pulls it out.
 */

const css = `
.uv-fbks { container-type: inline-size; background: var(--uv-surface, #f3e3c8); color: var(--uv-ink, #2b1b12); font: 17px/1.7 "Geeza Pro", "Noto Naskh Arabic", "Segoe UI", Tahoma, serif; }
.uv-fbks, .uv-fbks :where(*) { box-sizing: border-box; }
.uv-fbks :where(*) { margin: 0; padding: 0; }
.uv-fbks :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-fbks :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-fbks :where(button, summary, select) { cursor: pointer; }
.uv-fbks :where(a) { color: inherit; text-decoration: none; }
.uv-fbks :where(ul, ol) { list-style: none; }
.uv-fbks :where(fieldset) { min-width: 0; border: 0; }
.uv-fbks :where(svg) { display: block; flex: none; }
.uv-fbks-in { max-width: 1160px; margin: 0 auto; padding: 48px 32px 24px; }
.uv-fbks-head { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 12px 40px; margin-bottom: 40px; }
.uv-fbks-head h2 { font-size: clamp(34px, 5cqi, 56px); font-weight: 700; line-height: 1.35; }
.uv-fbks-head p { max-width: 38ch; }
.uv-fbks-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 32px 24px; }
.uv-fbks-row ul { display: flex; align-items: end; gap: 3px; height: 236px; padding: 0 14px; border-bottom: 14px solid #7a4a2b; box-shadow: 0 5px 0 #55311b; }
.uv-fbks-row li { flex: 0 1 var(--_w); min-width: 40px; height: var(--_h); }
.uv-fbks-row li:last-child { rotate: 5deg; transform-origin: 0 100%; margin-inline-start: 10px; }
.uv-fbks-row a { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; border-radius: 3px 3px 0 0; background: linear-gradient(90deg, rgb(255 255 255 / .16), transparent 22% 78%, rgb(0 0 0 / .2)), linear-gradient(transparent 14px, var(--_t) 14px 17px, transparent 17px calc(100% - 17px), var(--_t) calc(100% - 17px) calc(100% - 14px), transparent 0), var(--_b); color: var(--_t); font-weight: 700; writing-mode: vertical-rl; white-space: nowrap; transition: translate .25s cubic-bezier(.3, 1.4, .5, 1); }
.uv-fbks-row a:hover, .uv-fbks-row a:focus-visible { translate: 0 -18px; }
.uv-fbks-row a:focus-visible { outline: 3px solid #2b1b12; outline-offset: 2px; }
.uv-fbks-row li:nth-child(5n + 1) { --_w: 52px; --_h: 200px; --_b: #9c2f24; --_t: #f8dfa8; }
.uv-fbks-row li:nth-child(5n + 2) { --_w: 44px; --_h: 176px; --_b: #1f4b57; --_t: #f3e3c8; }
.uv-fbks-row li:nth-child(5n + 3) { --_w: 58px; --_h: 212px; --_b: #d99a2b; --_t: #3a2107; }
.uv-fbks-row li:nth-child(5n + 4) { --_w: 46px; --_h: 188px; --_b: #4c5b2c; --_t: #f5ecc9; }
.uv-fbks-row li:nth-child(5n) { --_w: 50px; --_h: 204px; --_b: #5b2a4c; --_t: #f6d5cf; }
.uv-fbks-row nav:nth-child(2) li:nth-child(odd) { --_b: #1f4b57; --_t: #f3e3c8; --_h: 194px; }
.uv-fbks-row nav:nth-child(2) li:nth-child(even) { --_b: #9c2f24; --_t: #f8dfa8; --_h: 208px; }
.uv-fbks-row nav:nth-child(3) li:nth-child(3n + 1) { --_b: #4c5b2c; --_t: #f5ecc9; }
.uv-fbks-row h3 { margin-top: 18px; font-weight: 700; text-align: center; }
.uv-fbks-end { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 32px; margin-top: 32px; font-size: 15px; }
.uv-fbks-end a { text-decoration: underline; text-underline-offset: 5px; }
@container (max-width: 640px) { .uv-fbks-in { padding: 36px 16px 20px; } }
@media (prefers-reduced-motion: reduce) { .uv-fbks a { transition: none; } }
`;

type Link = { label: string; href: string };

export function BookshelfFooter({
  name, line, shelves, contact, note,
}: {
  name: string;
  line: string;
  /** up to five short links on each */
  shelves: { title: string; books: Link[] }[];
  contact: Link;
  note: string;
}) {
  return (
    <footer className="uv-fbks" dir="rtl" lang="ar">
      <style href="uv-footer-bookshelf" precedence="medium">{css}</style>
      <div className="uv-fbks-in">
        <div className="uv-fbks-head"><h2>{name}</h2><p>{line}</p></div>
        <div className="uv-fbks-row">
          {shelves.map((s) => (
            <nav key={s.title} aria-label={s.title}>
              <ul>{s.books.map((b) => <li key={b.label}><a href={b.href}>{b.label}</a></li>)}</ul>
              <h3 aria-hidden="true">{s.title}</h3>
            </nav>
          ))}
        </div>
        <div className="uv-fbks-end"><span>{note}</span><a href={contact.href}>{contact.label}</a></div>
      </div>
    </footer>
  );
}

const books = (...labels: string[]) => labels.map((label) => ({ label, href: "#top" }));

export default function BookshelfFooterExample() {
  return (
    <BookshelfFooter
      name="دار الورّاق" line="مكتبة حيّ تبيع الكتب وتعيرها، وتترك لك كرسيًّا قرب النافذة."
      shelves={[
        { title: "على الرف", books: books("وصل حديثًا", "روايات", "كتب الأطفال", "شعر", "مستعملة") },
        { title: "في المكتبة", books: books("أمسية الخميس", "نادي القراءة", "أوقات العمل", "المقهى") },
        { title: "خدماتنا", books: books("استعارة", "بع كتبك", "بطاقة هدية", "توصيل") },
      ]}
      note="مفتوحون كل يوم من العاشرة صباحًا حتى العاشرة مساءً" contact={{ label: "اكتب لنا", href: "#top" }}
    />
  );
}
