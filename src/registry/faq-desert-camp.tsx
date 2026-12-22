"use client";

/**
 * Desert camp FAQ, right to left. Uiverse Originals, MIT: free to use and adapt. React 19, no dependencies.
 *
 *   <DesertFaq title="قبل أن تنطلق" items={[{ question: "…", answer: "…" }]} action={{ label: "احجز", href: "/book" }} />
 *
 * Night over the dunes, drawn in CSS and one SVG. One answer is open at a time, and each one that
 * opens lights the fire a little more. No scripts are needed for any of it.
 */
import { useId } from "react";

const css = `
.uv-fqds { container-type: inline-size; position: relative; isolation: isolate; overflow: hidden; background: linear-gradient(#141233, #3b2354 45%, #a4475a 78%, #e98a4c); color: var(--uv-ink, #fdf0dc); font: 18px/1.8 "Geeza Pro", "Noto Naskh Arabic", "Segoe UI", Tahoma, serif; }
.uv-fqds, .uv-fqds :where(*) { box-sizing: border-box; }
.uv-fqds :where(*) { margin: 0; padding: 0; }
.uv-fqds :where(h1, h2, h3, h4) { font-size: inherit; font-weight: inherit; }
.uv-fqds :where(button, input, select, textarea) { border: 0; border-radius: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; }
.uv-fqds :where(button, summary, select) { cursor: pointer; }
.uv-fqds :where(a) { color: inherit; text-decoration: none; }
.uv-fqds :where(ul, ol) { list-style: none; }
.uv-fqds :where(fieldset) { min-width: 0; border: 0; }
.uv-fqds :where(svg) { display: block; flex: none; }
.uv-fqds::before { content: ""; position: absolute; z-index: -2; inset: 0 0 45%; background: radial-gradient(1.6px 1.6px at 20px 30px, #fff, transparent), radial-gradient(1.2px 1.2px at 90px 80px, #ffe9c4, transparent), radial-gradient(1.8px 1.8px at 160px 20px, #fff, transparent), radial-gradient(1px 1px at 210px 120px, #fff, transparent), radial-gradient(1.4px 1.4px at 130px 150px, #ffd9b0, transparent); background-size: 240px 180px; mask: linear-gradient(#000, transparent); }
.uv-fqds-in { max-width: 760px; margin: 0 auto; padding: 72px 24px 300px; }
.uv-fqds h2 { font-size: clamp(36px, 6cqi, 60px); font-weight: 700; line-height: 1.4; text-align: center; }
.uv-fqds-in > p { max-width: 44ch; margin: 4px auto 36px; text-align: center; }
.uv-fqds details { margin-bottom: 10px; border-radius: 18px; background: rgb(20 14 44 / .62); interpolate-size: allow-keywords; transition: background-color .3s; }
.uv-fqds details[open] { background: rgb(20 14 44 / .86); }
.uv-fqds summary { display: flex; align-items: center; gap: 16px; padding: 14px 22px; font-size: 19px; font-weight: 700; list-style: none; }
.uv-fqds summary::-webkit-details-marker { display: none; }
.uv-fqds summary:focus-visible { outline: 3px solid var(--uv-accent, #ffc163); outline-offset: 2px; border-radius: 18px; }
/* a crescent that fills to a full moon */
.uv-fqds summary::before { content: ""; flex: none; width: 22px; height: 22px; border-radius: 50%; background: transparent; box-shadow: inset 7px -3px 0 0 var(--uv-accent, #ffc163); transition: box-shadow .35s; }
.uv-fqds [open] > summary::before { box-shadow: inset 22px -3px 0 0 var(--uv-accent, #ffc163); }
.uv-fqds details::details-content { height: 0; overflow: clip; transition: height .32s cubic-bezier(.3, .8, .3, 1), content-visibility .32s allow-discrete; }
.uv-fqds details[open]::details-content { height: auto; }
.uv-fqds details p { padding: 0 60px 20px 22px; }
.uv-fqds-act { display: block; width: fit-content; margin: 28px auto 0; padding: 12px 34px; border-radius: 99px; background: var(--uv-accent, #ffc163); color: var(--uv-on, #331606); font-weight: 700; transition: scale .15s; }
.uv-fqds-act:hover { scale: 1.04; }
.uv-fqds-act:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
.uv-fqds-dunes { position: absolute; z-index: -1; inset: auto 0 0; width: 100%; height: 290px; }
.uv-fqds-fire { transform-origin: 50% 100%; transform-box: fill-box; animation: uv-fqds-fire .9s ease-in-out infinite alternate; }
.uv-fqds-glow { opacity: .35; transition: opacity .6s; }
.uv-fqds:has(details[open]) .uv-fqds-glow { opacity: .75; }
@keyframes uv-fqds-fire { from { transform: scale(.94, .9) skewX(-3deg); } to { transform: scale(1.04, 1.08) skewX(4deg); } }
@container (max-width: 560px) { .uv-fqds-in { padding: 48px 14px 260px; } .uv-fqds details p { padding: 0 22px 18px; } }
@media (prefers-reduced-motion: reduce) { .uv-fqds *, .uv-fqds *::before, .uv-fqds details::details-content { animation: none !important; transition: none !important; } }
`;

export function DesertFaq({
  title, intro, items, action,
}: {
  title: string;
  intro: string;
  items: { question: string; answer: string }[];
  action: { label: string; href: string };
}) {
  const name = useId();
  return (
    <section className="uv-fqds" dir="rtl" lang="ar">
      <style href="uv-faq-desert-camp" precedence="medium">{css}</style>
      <div className="uv-fqds-in">
        <h2>{title}</h2>
        <p>{intro}</p>
        {items.map((x, i) => <details key={x.question} name={name} open={i === 0}><summary>{x.question}</summary><p>{x.answer}</p></details>)}
        <a className="uv-fqds-act" href={action.href}>{action.label}</a>
      </div>
      <svg className="uv-fqds-dunes" viewBox="0 0 1200 290" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 150c180-70 330-60 520 0s420 40 680-50v190H0z" fill="#7a3352" />
        <path d="M0 210c240-80 420-30 620 0s380 0 580-70v150H0z" fill="#4a2148" />
        <circle className="uv-fqds-glow" cx="600" cy="214" r="92" fill="#ff9a3d" />
        <path d="M470 232l64-92 64 92zM690 236l46-68 46 68z" fill="#1c1030" /><path d="M534 140l14 92h-28zM736 168l10 68h-20z" fill="#e98a4c" />
        <path className="uv-fqds-fire" d="M632 236c-18-14-14-34 0-54 2 12 12 14 10 26 6-4 6-8 6-12 12 16 8 32-4 40z" fill="#ffc163" />
        <path d="M0 262c300-50 520-30 700-20s340 0 500-26v74H0z" fill="#2b1534" />
      </svg>
    </section>
  );
}

export default function DesertFaqExample() {
  return (
    <DesertFaq
      title="قبل أن تنطلق إلى المخيّم" intro="أكثر ما يسألنا عنه الضيوف. وإن بقي سؤال، فمكانه حول النار."
      action={{ label: "احجز ليلتك", href: "#top" }}
      items={[
        { question: "ماذا أحضر معي؟", answer: "ملابس خفيفة للنهار ومعطفًا لليل، فالحرارة تهبط كثيرًا بعد الغروب. الفراش والماء والعشاء علينا." },
        { question: "كيف أصل إلى المخيّم؟", answer: "تترك سيارتك عند المحطة في آخر الطريق المعبّد، ونأخذك منها بسيارة دفع رباعي. الرحلة عشرون دقيقة." },
        { question: "هل يناسب الأطفال؟", answer: "نعم، من عمر ست سنوات. لهم خيمة قرب خيمتكم، ودليل يعلّمهم أسماء النجوم." },
        { question: "وماذا لو هبّت عاصفة؟", answer: "نتابع الطقس كل صباح. إن كان غير آمن، نتصل بك قبل يوم ونغيّر الموعد أو نعيد لك المبلغ كاملًا." },
      ]}
    />
  );
}
