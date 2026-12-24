"use client";

import { SiteLink } from "../_site/router";
import { days } from "./data";
import { DayPicker, Letter, useDay } from "./days";

export function Home() {
  const [day] = useDay();
  return (
    <section>
      <div className="hiraf-w hiraf-hero">
        <div>
          <h1>ثلاثة أيام، وحرف واحد ونقاط</h1>
          <p className="hiraf-lead">ملتقى لمن يرسمون الحرف العربي ويطبعونه ويبرمجونه. من ١٢ إلى ١٤ نوفمبر في صفاقس.</p>
          <DayPicker label="اختر يومًا" />
          <p className="hiraf-theme" aria-live="polite">
            <b>{days[day].title}</b>
            <br />
            {days[day].about}
          </p>
          <SiteLink className="hiraf-btn" to="program">
            ابنِ جدولك
          </SiteLink>
        </div>
        <div>
          <Letter day={day} />
        </div>
      </div>
      <div className="hiraf-band">
        <div className="hiraf-w">
          <div>
            <h2>اسمع</h2>
            <p>إحدى عشرة محاضرة، وكلها بالعربية. لا أحد يقرأ من الشاشة، فهذا شرطنا الوحيد على المتحدثين.</p>
          </div>
          <div>
            <h2>جرّب</h2>
            <p>أربع ورش لا تزيد الواحدة على عشرين كرسيًا: قصبة وحبر، أو لوحة مفاتيح ومحرر خطوط.</p>
          </div>
          <div>
            <h2>اجلس معنا</h2>
            <p>الغداء على طاولة واحدة طويلة. من يأتي وحده يغادر ومعه ثلاثة أرقام هواتف على الأقل.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
