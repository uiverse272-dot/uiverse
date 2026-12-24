"use client";

import { useId } from "react";
import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { ar, bedrooms, flats, floors, pounds } from "./data";
import { FloorPlan } from "./floor-plan";
import { Pick } from "./parts";
import { areaOf } from "./plans";

const LOW = 2500000,
  HIGH = 8000000;
const found = (n: number) =>
  n === 0 ? "لا توجد شقة بهذه الشروط. ارفع السعر قليلًا أو ألغِ إطلالة البحر." : n === 1 ? "شقة واحدة" : n === 2 ? "شقتان" : `${ar(n)} شقق`;

export function Flats() {
  const [beds, setBeds] = useKept("filter", 0),
    [most, setMost] = useKept("most", HIGH),
    [sea, setSea] = useKept("sea", false),
    id = useId();
  const shown = flats.filter((f) => (!beds || f.beds === beds) && f.price <= most && (!sea || f.sea));
  return (
    <section>
      <div className="shurfa-w shurfa-pg">
        <h1>الشقق المتاحة</h1>
        <div className="shurfa-tools">
          <fieldset className="shurfa-f">
            <legend>غرف النوم</legend>
            <Pick
              options={[
                [0, "الكل"],
                [1, "١"],
                [2, "٢"],
                [3, "٣"],
              ]}
              value={beds}
              onPick={setBeds}
            />
          </fieldset>
          <div className="shurfa-f">
            <label htmlFor={id}>
              أعلى سعر: <output htmlFor={id}>{pounds(most)}</output>
            </label>
            <input type="range" id={id} min={LOW} max={HIGH} step="100000" value={most} onChange={(e) => setMost(+e.target.value)} />
          </div>
          <label className="shurfa-chk">
            <input type="checkbox" checked={sea} onChange={(e) => setSea(e.target.checked)} />
            تطل على البحر
          </label>
        </div>
        <p className="shurfa-lead" role="status" style={{ margin: "0 0 18px" }}>
          {found(shown.length)}
        </p>
        <div className="shurfa-flats">
          {shown.map((f) => (
            <SiteLink key={f.id} to={`flat/${f.id}`}>
              <FloorPlan beds={f.beds} />
              <h3>{f.name}</h3>
              <span>{`${bedrooms[f.beds]}، ${ar(areaOf(f.beds))} م²، الدور ${floors[f.floor]}${f.sea ? "، تطل على البحر" : ""}`}</span>
              <b>{pounds(f.price)}</b>
            </SiteLink>
          ))}
        </div>
      </div>
    </section>
  );
}
