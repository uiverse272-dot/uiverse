"use client";

import { useKept } from "../_site/kept";
import { ar } from "./data";
import { Pick } from "./parts";

const kinds = { all: "الكل", eat: "طعام", kid: "أطفال", life: "خدمات" },
  hue = { eat: "#ff9a7d", kid: "#ffcf5c", life: "#fff" };
/** Minutes on foot, then where the pin stands on the map. */
const places: { name: string; kind: keyof typeof hue; minutes: number; x: number; y: number }[] = [
  { name: "المخبز", kind: "eat", minutes: 2, x: 300, y: 250 },
  { name: "سوق السمك", kind: "eat", minutes: 9, x: 560, y: 120 },
  { name: "مقهى على البحر", kind: "eat", minutes: 6, x: 420, y: 90 },
  { name: "المدرسة", kind: "kid", minutes: 7, x: 130, y: 190 },
  { name: "الحديقة", kind: "kid", minutes: 4, x: 230, y: 420 },
  { name: "الصيدلية", kind: "life", minutes: 3, x: 440, y: 330 },
  { name: "محطة الترام", kind: "life", minutes: 5, x: 560, y: 400 },
  { name: "العيادة", kind: "life", minutes: 11, x: 90, y: 440 },
];
const walk = (n: number) => (n === 2 ? "دقيقتان" : n > 10 ? `${ar(n)} دقيقة` : `${ar(n)} دقائق`);

export function Area() {
  const [kind, setKind] = useKept<keyof typeof kinds>("kind", "all"),
    shown = (k: string) => kind === "all" || k === kind;
  return (
    <section>
      <div className="shurfa-w shurfa-pg">
        <h1>ما تصل إليه ماشيًا</h1>
        <p className="shurfa-lead">الدقائق محسوبة بخطوة من يحمل كيس خضار، لا بخطوة رياضي.</p>
        <div className="shurfa-near">
          <svg className="shurfa-map" viewBox="0 0 720 560" role="img" aria-label="خريطة الحي والأماكن القريبة من المبنى">
            <path d="M0 0h720v560H0z" fill="#f3e9d2" />
            <path d="M0 0h720v70q-120 34-260 6T180 82 0 60z" fill="#4fb0bb" />
            <path d="M0 60q90 34 180 22t280-6 260-6v14q-120 34-260 6t-280 6T0 76z" fill="#fff6dd" />
            <path d="M170 360h130v130H170z" fill="#a9d59b" />
            <path
              d="M0 150q360 40 720 0M0 300h720M0 520h720M160 100v460M360 110v450M520 100v460M650 100v460"
              stroke="#fff"
              strokeWidth="20"
              fill="none"
            />
            <path d="M0 300h720" stroke="#d8c69c" strokeWidth="3" strokeDasharray="10 8" fill="none" />
            <path
              d="M185 180h70v90h-70zM30 340h100v60H30zM385 180h110v90H385zM545 180h80v90h-80zM385 360h60v60h-60zM545 440h80v50h-80zM30 190h50v80H30zM675 340h45v120h-45z"
              fill="#e2d3ab"
            />
            <g transform="translate(360 300)">
              <path d="M-30-46h60v66h-60z" fill="#12304a" />
              <path d="M-36-46a36 20 0 0 1 72 0z" fill="#ff9a7d" />
              <path d="M-18-34h12v12h-12zM6-34h12v12H6zM-18-12h12v12h-12zM6-12h12v12H6z" fill="#ffcf5c" />
            </g>
            {places.map((p) => (
              <g key={p.name} className={shown(p.kind) ? "shurfa-pin" : "shurfa-pin shurfa-off"} transform={`translate(${p.x} ${p.y})`}>
                <path d="M0 22C-16 4-20-4-20-14a20 20 0 0 1 40 0C20-4 16 4 0 22z" fill={hue[p.kind]} stroke="#12304a" strokeWidth="3" />
                <text y="-7" textAnchor="middle" fontSize="18" fontWeight="700" fill="#12304a" fontFamily="Geeza Pro, Tahoma, sans-serif">
                  {ar(p.minutes)}
                </text>
              </g>
            ))}
          </svg>
          <div>
            <fieldset>
              <legend className="shurfa-vh">نوع المكان</legend>
              <Pick options={Object.entries(kinds) as [keyof typeof kinds, string][]} value={kind} onPick={setKind} />
            </fieldset>
            <ul aria-live="polite">
              {places
                .filter((p) => shown(p.kind))
                .sort((a, b) => a.minutes - b.minutes)
                .map((p) => (
                  <li key={p.name}>
                    <span>{p.name}</span>
                    <b>{walk(p.minutes)}</b>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
