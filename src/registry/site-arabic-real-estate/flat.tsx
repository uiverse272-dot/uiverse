"use client";

import { useEffect, useId } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { ar, bedrooms, flats, floors, pounds } from "./data";
import { FloorPlan } from "./floor-plan";
import { Facts } from "./parts";
import { areaOf } from "./plans";

export function FlatPage({ item }: { item?: string }) {
  const flat = flats.find((f) => f.id === item) ?? flats[0],
    [, setLooked] = useKept("flat", "b4");
  /* the visit form starts with the flat you looked at last */
  useEffect(() => setLooked(flat.id), [flat.id, setLooked]);
  return (
    <section>
      <div className="shurfa-w shurfa-pg">
        <SiteLink className="shurfa-back" to="flats">
          كل الشقق
        </SiteLink>
        <h1>{flat.name}</h1>
        <p className="shurfa-lead">{`${bedrooms[flat.beds]} في الدور ${floors[flat.floor]}${flat.sea ? "، والبحر أمامك من الشُرفة" : "، على شارع هادئ"}.`}</p>
        <div className="shurfa-one">
          <div className="shurfa-sheet">
            <FloorPlan beds={flat.beds} live />
          </div>
          <div>
            <Facts
              style={{ marginTop: 0 }}
              facts={[
                ["صافي المساحة", `${ar(areaOf(flat.beds))} م²`],
                ["السعر", pounds(flat.price)],
              ]}
            />
            <SiteLink className="shurfa-btn" to="visit">
              احجز زيارة لها
            </SiteLink>
            <Instalments price={flat.price} />
          </div>
        </div>
      </div>
    </section>
  );
}

const inYears = (n: number) => (n === 1 ? "سنة واحدة" : n === 2 ? "سنتان" : `${ar(n)} سنوات`);

function Instalments({ price }: { price: number }) {
  const [down, setDown] = useKept("down", 20),
    [years, setYears] = useKept("years", 6),
    id = useId();
  return (
    <div className="shurfa-calc">
      <h2>القسط الشهري</h2>
      <label htmlFor={`${id}d`}>
        <span>المقدّم</span>
        <output htmlFor={`${id}d`}>{`${ar(down)}٪، ${pounds((price * down) / 100)}`}</output>
      </label>
      <input type="range" id={`${id}d`} min="10" max="60" step="5" value={down} onChange={(e) => setDown(+e.target.value)} />
      <label htmlFor={`${id}y`}>
        <span>المدة</span>
        <output htmlFor={`${id}y`}>{inYears(years)}</output>
      </label>
      <input type="range" id={`${id}y`} min="1" max="8" value={years} onChange={(e) => setYears(+e.target.value)} />
      <p className="shurfa-pay" aria-live="polite">{`${pounds((price * (1 - down / 100)) / years / 12)} في الشهر`}</p>
      <small>بلا فوائد. مثال للتوضيح، والعقد هو المرجع.</small>
    </div>
  );
}
