"use client";

import { useKept } from "../_site/kept";
import { SiteLink } from "../_site/router";
import { ar, flats, pounds } from "./data";
import { FloorPlan } from "./floor-plan";
import { Facts, Pick } from "./parts";
import { areaOf } from "./plans";

export function Home() {
  const [beds, setBeds] = useKept("beds", 2),
    [, setFilter] = useKept("filter", 0);
  return (
    <section>
      <div className="shurfa-w shurfa-hero">
        <div>
          <h1>ابدأ بالمخطط، لا بالصورة</h1>
          <p>الصور تُجمّل كل شيء. المخطط يخبرك أين تضع السرير، وهل يصل النور إلى المطبخ.</p>
          <fieldset>
            <legend style={{ fontWeight: 700, marginBottom: 8 }}>كم غرفة نوم تحتاج؟</legend>
            <Pick
              options={[
                [1, "واحدة"],
                [2, "اثنتان"],
                [3, "ثلاث"],
              ]}
              value={beds}
              onPick={setBeds}
            />
          </fieldset>
          <Facts
            aria-live="polite"
            facts={[
              ["صافي المساحة", `${ar(areaOf(beds))} م²`],
              ["تبدأ من", pounds(Math.min(...flats.filter((f) => f.beds === beds).map((f) => f.price)))],
            ]}
          />
          <SiteLink className="shurfa-btn" to="flats" onClick={() => setFilter(beds)}>
            شاهد هذه الشقق
          </SiteLink>
        </div>
        <div>
          <FloorPlan key={beds} beds={beds} live />
        </div>
      </div>
      <div className="shurfa-band">
        <div className="shurfa-w">
          <div>
            <h2>المساحة الصافية</h2>
            <p>نكتب مساحة ما تمشي عليه فعلًا. لا نحسب السلم ولا المصعد ولا نصيبك من الهواء.</p>
          </div>
          <div>
            <h2>كل شقة لها شُرفة</h2>
            <p>لا نبني شقة بلا شُرفة، حتى أصغرها. هكذا بدأنا وهكذا سمّينا أنفسنا.</p>
          </div>
          <div>
            <h2>السعر مكتوب</h2>
            <p>السعر أمامك قبل أن تتصل، ومعه القسط. لن يقول لك أحد «شرّفنا في المكتب».</p>
          </div>
        </div>
      </div>
    </section>
  );
}
