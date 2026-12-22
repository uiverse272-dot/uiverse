"use client";

/**
 * On-this-page sidebar. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <SectionNav items={[{ id: "install", label: "Install" }, { id: "keys", label: "Keys", sub: true }]} />
 *
 * Follows the reader: the line fills as they scroll, and the section they're in is marked. Each `id`
 * is the id of a heading or section on the page.
 */
import { useEffect, useRef, useState } from "react";

const css = `
.uv-sdoc { --_a: var(--uv-accent, #c2410c); position: sticky; top: 24px; font: 15px/1.4 "Gill Sans", "Gill Sans MT", Calibri, "Trebuchet MS", sans-serif; color: var(--uv-ink, #57534e); }
.uv-sdoc, .uv-sdoc :where(*) { box-sizing: border-box; }
.uv-sdoc :where(*) { margin: 0; padding: 0; }
.uv-sdoc :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-sdoc :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-sdoc :where(button, summary, select) { cursor: pointer; }
.uv-sdoc :where(a) { color: inherit; text-decoration: none; }
.uv-sdoc :where(ul, ol) { list-style: none; }
.uv-sdoc :where(fieldset) { min-width: 0; border: 0; }
.uv-sdoc :where(svg) { display: block; flex: none; }
.uv-sdoc h2 { margin-bottom: 12px; color: #1c1917; font-size: 16px; font-weight: 600; }
.uv-sdoc ol { position: relative; padding-inline-start: 18px; }
.uv-sdoc ol::before, .uv-sdoc ol::after { content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; width: 3px; border-radius: 3px; background: #e4ded4; }
.uv-sdoc ol::after { background: var(--_a); transform: scaleY(var(--_read, 0)); transform-origin: 0 0; }
.uv-sdoc a { display: block; padding: 6px 0; transition: color .15s, translate .2s; }
.uv-sdoc a[data-sub] { padding-inline-start: 16px; font-size: 14px; }
.uv-sdoc a:hover { color: #1c1917; }
.uv-sdoc a:focus-visible { outline: 2px solid var(--_a); outline-offset: 2px; border-radius: 3px; }
.uv-sdoc a[aria-current] { color: var(--_a); font-weight: 600; translate: 4px 0; }
[dir="rtl"] .uv-sdoc a[aria-current] { translate: -4px 0; }
@media (prefers-reduced-motion: reduce) { .uv-sdoc * { transition: none !important; } }
`;

export function SectionNav({ items, title = "On this page" }: { items: { id: string; label: string; sub?: boolean }[]; title?: string }) {
  const [at, setAt] = useState<string | undefined>(items[0]?.id);
  const list = useRef<HTMLOListElement>(null);
  /* a click marks what was clicked, even if the page is too short to bring it to the top */
  const held = useRef(0);
  useEffect(() => {
    const follow = () => {
      const page = document.documentElement, room = page.scrollHeight - innerHeight;
      list.current?.style.setProperty("--_read", String(room > 0 ? Math.min(1, scrollY / room) : 1));
      if (Date.now() < held.current) return void (held.current = Date.now() + 150);
      const seen = items.filter((x) => (document.getElementById(x.id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.3);
      /* the last section may be too short to reach the top, so the end of the page counts as it */
      setAt((room - scrollY < 2 ? items.at(-1) : (seen.at(-1) ?? items[0]))?.id);
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => { removeEventListener("scroll", follow); removeEventListener("resize", follow); };
  }, [items]);
  return (
    <nav className="uv-sdoc" aria-label={title}>
      <style href="uv-sidebar-docs" precedence="medium">{css}</style>
      <h2>{title}</h2>
      <ol ref={list}>
        {items.map((x) => <li key={x.id}><a href={`#${x.id}`} onClick={() => { setAt(x.id); held.current = Date.now() + 150; }} data-sub={x.sub ? "" : undefined} aria-current={x.id === at ? "location" : undefined}>{x.label}</a></li>)}
      </ol>
    </nav>
  );
}

const PAGE = [
  { id: "before", label: "Before you start", body: ["Work somewhere warm, with the clay at room temperature. Cold clay cracks at the rim, and no amount of water puts that right afterwards.", "You need about 500 g for a mug. Wedge it thirty times, until a cut through the middle shows no air."] },
  { id: "centre", label: "Centring", body: ["Throw the ball down hard, as near the middle of the wheel as you can. Wet your hands, brace your elbows on your thighs, and lean in slowly. The clay should push back evenly.", "If it wobbles, stop pushing. Wait one full turn, then lean in again."] },
  { id: "cone", label: "Coning up and down", sub: true, body: ["Squeeze from the base and let the clay rise into a cone, then press the top back down with the heel of your hand. Do it three times. It lines the clay up and saves you trouble later."] },
  { id: "open", label: "Opening", body: ["Press both thumbs into the centre until they are a finger's width from the wheel. Check with a needle: 6 mm is right for a mug, a little more if you mean to trim a foot.", "Pull the base out flat, then run a finger across it twice to press it together."] },
  { id: "walls", label: "Pulling the walls", body: ["Slow the wheel down. One hand inside, one outside, knuckles level. Lift at the speed the wheel turns, and don't stop halfway.", "Three pulls are enough. The wall should be the same thickness from bottom to top."] },
  { id: "handle", label: "The handle", body: ["Wait a day. Score both parts, add slip, and press until a little squeezes out. Then dry the whole mug slowly, under a loose bag."] },
];

export default function SectionNavExample() {
  return (
    <div style={{ background: "#fdfaf5", color: "#292524", font: '18px/1.65 "Iowan Old Style", Palatino, Georgia, serif' }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "32px 72px", maxWidth: 980, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ flex: "0 0 200px" }}><SectionNav items={PAGE} /></div>
        <article style={{ flex: "1 1 280px", minWidth: 0 }}>
          <h1 style={{ margin: "0 0 32px", fontSize: 44, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-.02em" }}>Throw your first mug</h1>
          {PAGE.map((s) => (
            <section key={s.id} id={s.id} style={{ paddingBottom: 40, scrollMarginTop: 32 }}>
              <h2 style={{ margin: "0 0 10px", fontSize: s.sub ? 20 : 26, fontWeight: 700, lineHeight: 1.2 }}>{s.label}</h2>
              {s.body.map((p) => <p key={p} style={{ margin: "0 0 16px" }}>{p}</p>)}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
