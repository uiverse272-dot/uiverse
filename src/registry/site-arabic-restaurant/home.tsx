"use client";

import { SiteLink } from "../_site/router";
import { dishes } from "./data";
import { Table, useLook } from "./table";

export function Home() {
  const [look] = useLook();
  return (
    <section>
      <div className="simat-w simat-hero">
        <div>
          <h1>المائدة مفروشة ولا ينقصها إلا أنت</h1>
          <p>مطبخ بيت حلبي في وسط عمّان. نطبخ كل يوم ما يكفي أهل البيت وضيوفهم، ثم نغلق.</p>
          <SiteLink className="simat-btn" to="menu">
            شاهد القائمة
          </SiteLink>
          <div className="simat-what" aria-live="polite">
            <b>{dishes[look].name}</b>
            <br />
            {dishes[look].about}
          </div>
        </div>
        <Table />
      </div>
      <div className="simat-night">
        <div className="simat-w">
          <div>
            <h2>نأكل معًا</h2>
            <p>الأطباق في الوسط والخبز ساخن، ولا أحد يأكل وحده. إن جئت منفردًا أجلسناك إلى الطاولة الطويلة قرب الفرن.</p>
          </div>
          <div>
            <h2>متى نفتح</h2>
            <dl>
              <div>
                <dt>السبت إلى الأربعاء</dt>
                <dd>١ ظهرًا إلى ١١</dd>
              </div>
              <div>
                <dt>الخميس</dt>
                <dd>١ ظهرًا إلى ١٢</dd>
              </div>
              <div>
                <dt>الجمعة</dt>
                <dd>مغلق، نحن عند أمي</dd>
              </div>
            </dl>
          </div>
          <div>
            <h2>أين نحن</h2>
            <p>درج الكلحة رقم ٧، البيت ذو الباب الأخضر. اتبع رائحة السماق.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
